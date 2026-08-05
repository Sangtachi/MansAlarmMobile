import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const CONTENT_MEDIA_BUCKET = 'content-media';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return client;
}

export type TodayContent = {
  phrase: string;
  sub_phrase: string | null;
  description: string | null;
  app_playback_url: string | null;
  shortform_video_url: string | null;
  poster_asset_path: string | null;
  reward_url: string | null;
  reward_title: string | null;
  reward_artist: string | null;
  reward_video_id: string | null;
};

export type PlaybackSource =
  | { type: 'video'; url: string }
  | { type: 'image'; url: string };

/** Resolve a storage path or absolute URL into a public poster URL. */
export function resolvePosterUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl?.trim()) {
    return null;
  }
  const value = pathOrUrl.trim();
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  if (!supabaseUrl) {
    return null;
  }
  return `${supabaseUrl}/storage/v1/object/public/${CONTENT_MEDIA_BUCKET}/${value.replace(/^\//, '')}`;
}

/**
 * Preferred playback source for home/mission backgrounds:
 * app_playback_url → shortform_video_url → poster image.
 */
export function resolvePlayback(content: TodayContent | null | undefined): PlaybackSource | null {
  if (!content) {
    return null;
  }
  if (content.app_playback_url?.trim()) {
    return { type: 'video', url: content.app_playback_url.trim() };
  }
  if (content.shortform_video_url?.trim()) {
    return { type: 'video', url: content.shortform_video_url.trim() };
  }
  const poster = resolvePosterUrl(content.poster_asset_path);
  if (poster) {
    return { type: 'image', url: poster };
  }
  return null;
}

/** Build a watchable YouTube URL from reward fields. */
export function resolveRewardYouTubeUrl(content: TodayContent | null | undefined): string | null {
  if (!content) {
    return null;
  }
  const candidateUrl = content.reward_url || content.shortform_video_url || content.app_playback_url;
  const videoId =
    content.reward_video_id?.trim()
    || (candidateUrl ? extractYouTubeVideoId(candidateUrl) : null);
  if (videoId) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }
  const url = candidateUrl?.trim();
  if (url && /^https?:\/\//i.test(url)) {
    return url;
  }
  return null;
}

function todayDateString(date = new Date()): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

/** Fetch published content for a specific date (defaults to today). Returns null when missing, unpublished, or misconfigured. */
export async function getTodayContent(dateStr?: string): Promise<TodayContent | null> {
  const supabase = getSupabase();
  if (!supabase) {
    return null;
  }

  const targetDate = dateStr || todayDateString();

  const { data, error } = await supabase
    .from('daily_contents')
    .select(
      'phrase, sub_phrase, description, app_playback_url, shortform_video_url, poster_asset_path, reward_url, reward_title, reward_artist, reward_video_id',
    )
    .eq('content_date', targetDate)
    .eq('is_published', true)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as TodayContent;
}

/** Extract a YouTube video ID from a URL or plain ID string. */
export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) {
    return watchMatch[1];
  }

  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) {
    return shortMatch[1];
  }

  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) {
    return shortsMatch[1];
  }

  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) {
    return embedMatch[1];
  }

  return null;
}

export type StoreProduct = {
  id: string;
  name: string;
  category: 'digital' | 'energy' | 'grooming' | 'gear';
  price: number;
  description: string;
  image_url: string | null;
  is_digital: boolean;
  outlink_url: string | null;
};

export type CommunityPost = {
  id: string;
  author_name: string;
  title: string;
  content: string;
  is_proof: boolean;
  likes_count: number;
  created_at: string;
};

const MOCK_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-digital-1',
    name: '티타늄 전사 알람 테마 & 음원 패스',
    category: 'digital',
    price: 3900,
    description: '아침을 강렬하게 깨워주는 전용 티타늄 테마 & BGM 무제한 사용권 (유형 B 디지털 재화)',
    image_url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&auto=format&fit=crop&q=80',
    is_digital: true,
    outlink_url: null,
  },
  {
    id: 'prod-digital-2',
    name: '갓생 챌린지 미션 패스권',
    category: 'digital',
    price: 1900,
    description: '급한 아침 미션을 1회 세이프 처리해주는 긴급 패스권 (유형 B 디지털 재화)',
    image_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    is_digital: true,
    outlink_url: null,
  },
  {
    id: 'prod-energy-1',
    name: '아침 에너지 아르기닌 & 밀크씨슬 샷',
    category: 'energy',
    price: 29900,
    description: '눈뜨자마자 피로를 털어내는 남성 전용 고함량 아르기닌 에너지 포션',
    image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
    is_digital: false,
    outlink_url: 'https://smartstore.naver.com',
  },
  {
    id: 'prod-grooming-1',
    name: '남성 올인원 블랙 스킨케어 세트',
    category: 'grooming',
    price: 34500,
    description: '10초 만에 끝내는 남성 피부 자극케어 & 수분 차단 올인원 로션',
    image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
    is_digital: false,
    outlink_url: 'https://smartstore.naver.com',
  },
];

const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    author_name: '강철의의지',
    title: '오늘 06:30 알람 1초만에 깼습니다!!',
    content: '타자 미션 치면서 잠 다 깼네요. 오늘 하루도 다들 갓생 사세요 👊',
    is_proof: true,
    likes_count: 12,
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 'post-2',
    author_name: '오운완러',
    title: '아침 운동 하시는 분들 루틴 공유 부탁드립니다',
    content: '알람 끄고 바로 공복 유산소 30분 뛰고 있는데 보충제 언제 드시나요?',
    is_proof: false,
    likes_count: 7,
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
];

export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_visible: boolean;
};

export type StoreProduct = {
  id: string;
  category_id: string;
  category_slug: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string | null;
  is_digital: boolean;
  outlink_url: string | null;
};

export async function fetchStoreCategories(): Promise<StoreCategory[]> {
  const supabase = getSupabase();
  const defaultCategories: StoreCategory[] = [
    { id: 'all', name: '전체', slug: 'all', sort_order: 0, is_visible: true },
    { id: 'digital', name: '🎫 디지털 패스 (유형 B)', slug: 'digital', sort_order: 1, is_visible: true },
    { id: 'energy', name: '⚡ 에너지/보충제', slug: 'energy', sort_order: 2, is_visible: true },
    { id: 'grooming', name: '🧴 멘즈 그루밍', slug: 'grooming', sort_order: 3, is_visible: true },
    { id: 'gear', name: '🏋️ 갓생 템', slug: 'gear', sort_order: 4, is_visible: true },
  ];

  if (!supabase) return defaultCategories;
  try {
    const { data, error } = await supabase
      .from('product_categories')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return defaultCategories;

    const fetched: StoreCategory[] = data.map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug || c.id,
      sort_order: c.sort_order ?? 0,
      is_visible: c.is_visible ?? true,
    }));

    if (!fetched.some((c) => c.slug === 'all' || c.id === 'all')) {
      fetched.unshift({ id: 'all', name: '전체', slug: 'all', sort_order: -1, is_visible: true });
    }

    return fetched;
  } catch {
    return defaultCategories;
  }
}

export async function fetchStoreProducts(): Promise<StoreProduct[]> {
  const supabase = getSupabase();
  if (!supabase) return MOCK_STORE_PRODUCTS.map((p) => ({ ...p, category_id: '', category_slug: p.category }));
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true });
    if (error || !data || data.length === 0) return MOCK_STORE_PRODUCTS.map((p) => ({ ...p, category_id: '', category_slug: p.category }));
    return data.map((item: any) => ({
      id: item.id,
      category_id: item.category_id || '',
      category_slug: item.category_slug || item.category || (item.is_digital ? 'digital' : 'energy'),
      name: item.title || item.name || '상품명 없음',
      category: item.is_digital ? 'digital' : (item.category || 'energy'),
      price: item.price ?? 0,
      description: item.summary || item.description || '',
      image_url: item.image_url ?? null,
      is_digital: Boolean(item.is_digital),
      outlink_url: item.outlink_url ?? null,
    }));
  } catch {
    return MOCK_STORE_PRODUCTS.map((p) => ({ ...p, category_id: '', category_slug: p.category }));
  }
}

let localPosts: CommunityPost[] = [...MOCK_COMMUNITY_POSTS];

export async function fetchCommunityPosts(): Promise<CommunityPost[]> {
  const supabase = getSupabase();
  if (!supabase) return localPosts;
  try {
    const { data, error } = await supabase.from('community_posts').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return localPosts;
    return data as CommunityPost[];
  } catch {
    return localPosts;
  }
}

export async function createCommunityPost(post: { title: string; content: string; author_name: string; is_proof: boolean }): Promise<void> {
  const newPost: CommunityPost = {
    id: `post-${Date.now()}`,
    author_name: post.author_name,
    title: post.title,
    content: post.content,
    is_proof: post.is_proof,
    likes_count: 0,
    created_at: new Date().toISOString(),
  };
  localPosts = [newPost, ...localPosts];

  const supabase = getSupabase();
  if (!supabase) return;
  try {
    await supabase.from('community_posts').insert(newPost);
  } catch {}
}

export async function likeCommunityPost(id: string): Promise<void> {
  localPosts = localPosts.map((p) => (p.id === id ? { ...p, likes_count: p.likes_count + 1 } : p));
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    const target = localPosts.find((p) => p.id === id);
    if (target) {
      await supabase.from('community_posts').update({ likes_count: target.likes_count }).eq('id', id);
    }
  } catch {}
}
