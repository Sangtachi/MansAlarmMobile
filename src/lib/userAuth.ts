import { getSupabase } from './supabase';

export type UserProfile = {
  id: string;
  nickname: string;
  email: string;
  jobTag: string; // e.g. '🏢 갓생 직장인', '🏋️ 헬스/운동', '⚡ 아침 루틴', '💼 자기계발'
  joinedAt: string;
};

const KEY_USER_PROFILE = 'mansalarm_user_profile';
const KEY_LIKED_POSTS = 'mansalarm_liked_posts';

export function getStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEY_USER_PROFILE);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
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

export async function loginUser(email: string, pass: string): Promise<UserProfile> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (!error && data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          nickname: data.user.user_metadata?.nickname || email.split('@')[0] || '갓생맨',
          email: data.user.email || email,
          jobTag: data.user.user_metadata?.jobTag || '🏢 갓생 직장인',
          joinedAt: new Date().toISOString(),
        };
        saveStoredProfile(profile);
        return profile;
      }
    } catch {}
  }

  // Fallback / Mock login for offline & local testing
  const mockProfile: UserProfile = {
    id: `user-${Date.now()}`,
    nickname: email.split('@')[0] || '갓생 전사',
    email,
    jobTag: '🏢 갓생 직장인',
    joinedAt: new Date().toISOString(),
  };
  saveStoredProfile(mockProfile);
  return mockProfile;
}

export async function signupUser(email: string, pass: string, nickname: string, jobTag: string): Promise<UserProfile> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          data: { nickname, jobTag },
        },
      });
      if (data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          nickname: nickname.trim() || '갓생맨',
          email,
          jobTag: jobTag || '🏢 갓생 직장인',
          joinedAt: new Date().toISOString(),
        };
        saveStoredProfile(profile);
        return profile;
      }
    } catch {}
  }

  const newProfile: UserProfile = {
    id: `user-${Date.now()}`,
    nickname: nickname.trim() || '갓생 전사',
    email,
    jobTag: jobTag || '🏢 갓생 직장인',
    joinedAt: new Date().toISOString(),
  };
  saveStoredProfile(newProfile);
  return newProfile;
}

export function logoutUser(): void {
  saveStoredProfile(null);
  const supabase = getSupabase();
  if (supabase) {
    void supabase.auth.signOut();
  }
}
