import { getSupabase } from './supabase';
import { getStoredProfile } from './userAuth';

export type CompletedDays = {
  [date: string]: { quote: string; completed: boolean };
};

const KEY_COMPLETED = 'mensalarm_completed';

export function todayYmd(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadLocalCompletedDays(): CompletedDays {
  try {
    const raw = localStorage.getItem(KEY_COMPLETED);
    if (!raw) return {};
    return JSON.parse(raw) as CompletedDays;
  } catch {
    return {};
  }
}

export function saveLocalCompletedDays(map: CompletedDays): void {
  try {
    localStorage.setItem(KEY_COMPLETED, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function markLocalMissionCompleted(missionDate: string, phrase: string): CompletedDays {
  const map = loadLocalCompletedDays();
  map[missionDate] = { quote: phrase, completed: true };
  saveLocalCompletedDays(map);
  try {
    localStorage.setItem(`mensalarm_completed_${missionDate}`, '1');
  } catch {}
  return map;
}

/** 클라우드에서 회원 미션 기록 불러오기 */
export async function fetchCloudCompletedDays(userId: string): Promise<CompletedDays> {
  const supabase = getSupabase();
  if (!supabase) return {};

  const { data, error } = await supabase
    .from('mission_completions')
    .select('mission_date, phrase')
    .eq('user_id', userId)
    .order('mission_date', { ascending: false })
    .limit(400);

  if (error || !data) {
    console.warn('[missionCompletions] fetch failed', error?.message);
    return {};
  }

  const map: CompletedDays = {};
  for (const row of data) {
    const date = String(row.mission_date).slice(0, 10);
    map[date] = { quote: row.phrase || '', completed: true };
  }
  return map;
}

/** 회원: 서버에 upsert */
export async function upsertCloudMissionCompletion(
  userId: string,
  missionDate: string,
  phrase: string
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  const { error } = await supabase.from('mission_completions').upsert(
    {
      user_id: userId,
      mission_date: missionDate,
      phrase: phrase || '',
      completed_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,mission_date' }
  );

  if (error) {
    console.warn('[missionCompletions] upsert failed', error.message);
    return false;
  }
  return true;
}

/** 로컬 → 클라우드 백필 (로그인 직후) */
export async function pushLocalCompletionsToCloud(userId: string): Promise<void> {
  const local = loadLocalCompletedDays();
  const entries = Object.entries(local).filter(([, v]) => v.completed);
  for (const [date, value] of entries) {
    await upsertCloudMissionCompletion(userId, date, value.quote || '');
  }
}

/** 로컬 ∪ 클라우드 병합 (클라우드 우선 문구) */
export function mergeCompletedDays(local: CompletedDays, cloud: CompletedDays): CompletedDays {
  return { ...local, ...cloud };
}

/**
 * 미션 성공 기록:
 * - 항상 LocalStorage (+ 호출측에서 native)
 * - 로그인 회원이면 Supabase mission_completions 에도 저장
 */
export async function recordMissionSuccess(phrase: string, missionDate = todayYmd()): Promise<CompletedDays> {
  const map = markLocalMissionCompleted(missionDate, phrase);
  const profile = getStoredProfile();
  if (profile?.id && !profile.id.startsWith('user-')) {
    await upsertCloudMissionCompletion(profile.id, missionDate, phrase);
  }
  return map;
}

/** 홈/클럽용: 게스트는 로컬, 회원은 로컬+클라우드 병합 */
export async function loadCompletedDaysForCurrentUser(): Promise<CompletedDays> {
  const local = loadLocalCompletedDays();
  const profile = getStoredProfile();
  if (!profile?.id || profile.id.startsWith('user-')) {
    return local;
  }

  const cloud = await fetchCloudCompletedDays(profile.id);
  const merged = mergeCompletedDays(local, cloud);
  saveLocalCompletedDays(merged);
  return merged;
}
