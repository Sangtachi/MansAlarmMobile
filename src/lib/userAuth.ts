import { getSupabase } from './supabase';
import { loadCompletedDaysForCurrentUser, pushLocalCompletionsToCloud } from './missionCompletions';

export type UserRole = 'member' | 'admin' | 'operator' | 'seller';

export type UserProfile = {
  id: string;
  nickname: string;
  email: string;
  jobTag: string;
  role: UserRole;
  joinedAt: string;
};

const KEY_USER_PROFILE = 'mansalarm_user_profile';
const KEY_LIKED_POSTS = 'mansalarm_liked_posts';

export function getStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEY_USER_PROFILE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    return {
      ...parsed,
      role: parsed.role || 'member',
    };
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: UserProfile | null): void {
  try {
    if (!profile) {
      localStorage.removeItem(KEY_USER_PROFILE);
    } else {
      localStorage.setItem(KEY_USER_PROFILE, JSON.stringify(profile));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getLikedPostIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY_LIKED_POSTS);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function toggleLikedPost(postId: string): { isLiked: boolean; likedIds: string[] } {
  const current = getLikedPostIds();
  const exists = current.includes(postId);
  let updated: string[];

  if (exists) {
    updated = current.filter((id) => id !== postId);
  } else {
    updated = [...current, postId];
  }

  try {
    localStorage.setItem(KEY_LIKED_POSTS, JSON.stringify(updated));
  } catch {}

  return { isLiked: !exists, likedIds: updated };
}

async function fetchOrCreateProfile(
  userId: string,
  email: string,
  fallbackNickname: string,
  fallbackJobTag: string
): Promise<UserProfile> {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      id: userId,
      nickname: fallbackNickname,
      email,
      jobTag: fallbackJobTag,
      role: 'member',
      joinedAt: new Date().toISOString(),
    };
  }

  const { data: existing } = await supabase
    .from('profiles')
    .select('id, email, role, nickname, job_tag, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (existing) {
    // 메타데이터가 더 최신이면 프로필 보강
    const nickname = existing.nickname || fallbackNickname;
    const jobTag = existing.job_tag || fallbackJobTag;
    if (!existing.nickname || !existing.job_tag) {
      await supabase
        .from('profiles')
        .update({
          nickname,
          job_tag: jobTag,
          email: existing.email || email,
        })
        .eq('id', userId);
    }
    return {
      id: userId,
      nickname,
      email: existing.email || email,
      jobTag,
      role: (existing.role as UserRole) || 'member',
      joinedAt: existing.created_at || new Date().toISOString(),
    };
  }

  // 트리거가 아직 안 돈 경우 upsert
  const { error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      email,
      role: 'member',
      nickname: fallbackNickname,
      job_tag: fallbackJobTag,
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.warn('[userAuth] profiles upsert failed', error.message);
  }

  return {
    id: userId,
    nickname: fallbackNickname,
    email,
    jobTag: fallbackJobTag,
    role: 'member',
    joinedAt: new Date().toISOString(),
  };
}

async function afterAuthSync(profile: UserProfile): Promise<UserProfile> {
  saveStoredProfile(profile);
  // 게스트 로컬 기록을 회원 클라우드로 이관 + 병합 로드
  if (!profile.id.startsWith('user-')) {
    await pushLocalCompletionsToCloud(profile.id);
    await loadCompletedDaysForCurrentUser();
  }
  return profile;
}

export async function loginUser(email: string, pass: string): Promise<UserProfile> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('서버 연결이 없습니다. 환경 변수(VITE_SUPABASE_URL)를 확인하세요.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
  if (error || !data.user) {
    throw new Error(error?.message || '로그인에 실패했습니다.');
  }

  const nickname =
    data.user.user_metadata?.nickname || email.split('@')[0] || '갓생맨';
  const jobTag = data.user.user_metadata?.jobTag || '🏢 갓생 직장인';
  const profile = await fetchOrCreateProfile(data.user.id, data.user.email || email, nickname, jobTag);
  return afterAuthSync(profile);
}

export async function signupUser(
  email: string,
  pass: string,
  nickname: string,
  jobTag: string
): Promise<UserProfile> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('서버 연결이 없습니다. 환경 변수(VITE_SUPABASE_URL)를 확인하세요.');
  }

  const trimmedNick = nickname.trim() || '갓생맨';
  const tag = jobTag || '🏢 갓생 직장인';

  const { data, error } = await supabase.auth.signUp({
    email,
    password: pass,
    options: {
      data: { nickname: trimmedNick, jobTag: tag },
    },
  });

  if (error) {
    throw new Error(error.message);
  }
  if (!data.user) {
    throw new Error('회원가입 응답에 사용자 정보가 없습니다.');
  }

  // 이메일 인증이 켜져 있어도 profiles 행은 트리거/upsert 로 준비
  const profile = await fetchOrCreateProfile(
    data.user.id,
    data.user.email || email,
    trimmedNick,
    tag
  );

  // signup_leads 에도 남김 (마케팅/가입 리드)
  try {
    await supabase.from('signup_leads').insert({
      nickname: trimmedNick,
      email,
      provider_preference: 'email',
      accepted_terms_at: new Date().toISOString(),
    });
  } catch {}

  return afterAuthSync(profile);
}

export async function updateUserProfile(patch: {
  nickname?: string;
  jobTag?: string;
}): Promise<UserProfile> {
  const current = getStoredProfile();
  if (!current) {
    throw new Error('로그인이 필요합니다.');
  }

  const next: UserProfile = {
    ...current,
    nickname: patch.nickname?.trim() || current.nickname,
    jobTag: patch.jobTag || current.jobTag,
  };

  const supabase = getSupabase();
  if (supabase && !current.id.startsWith('user-')) {
    const { error } = await supabase
      .from('profiles')
      .update({
        nickname: next.nickname,
        job_tag: next.jobTag,
      })
      .eq('id', current.id);
    if (error) {
      throw new Error(error.message);
    }
    await supabase.auth.updateUser({
      data: { nickname: next.nickname, jobTag: next.jobTag },
    });
  }

  saveStoredProfile(next);
  return next;
}

export function logoutUser(): void {
  saveStoredProfile(null);
  const supabase = getSupabase();
  if (supabase) {
    void supabase.auth.signOut();
  }
}
