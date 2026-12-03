const SPOTIFY_API = "https://api.spotify.com/v1";

/**
 * 전역 rate limit 쿨다운 — 429 발생 시 모든 요청을 일시 중단
 * 403 경로 블록 — 403 반환된 경로를 5분간 자동 차단
 */
let _cooldownUntil = 0;

// 403 반환된 경로를 5분간 블록
const _403blockedPaths = new Map<string, number>();

// 세마포어 기반 동시성 제한 (최대 2개, 100ms 간격 — rate limit 회피)
const _MAX_CONCURRENT = 2;
const _GAP_MS = 100;
let _running = 0;
const _waiting: Array<() => void> = [];

export function spotifyFetch(url: string, options: RequestInit = {}): Promise<Response> {
  return new Promise((resolve, reject) => {
    const run = async () => {
      _running++;
      try {
        const res = await _spotifyFetchInner(url, options);
        resolve(res);
      } catch (e) {
        reject(e);
      } finally {
        await new Promise((r) => setTimeout(r, _GAP_MS));
        _running--;
        if (_waiting.length > 0) _waiting.shift()!();
      }
    };
    if (_running < _MAX_CONCURRENT) run();
    else _waiting.push(run);
  });
}

function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 8000): Promise<Response> {
  return Promise.race([
    fetch(url, options),
    new Promise<Response>((resolve) =>
      setTimeout(() => resolve(new Response(JSON.stringify({ error: "timeout" }), { status: 408 })), timeoutMs),
    ),
  ]);
}

async function _spotifyFetchInner(url: string, options: RequestInit): Promise<Response> {
  const shortUrl = url.replace("https://api.spotify.com/v1", "");
  const isCorePath = shortUrl.startsWith("/me/");
  const cooldownRemaining = _cooldownUntil - Date.now();

  // 403 블록은 조회(GET)에만 적용한다.
  // 쓰기 요청의 403은 "남의 플레이리스트 수정" 같은 유저별 권한 문제라서,
  // 전역으로 막으면 한 유저의 실패가 다른 유저(소유자)의 요청까지 차단하게 된다.
  const isReadRequest = (options.method ?? "GET").toUpperCase() === "GET";

  // 403 블록된 경로 체크
  const pathPrefix = shortUrl.split("?")[0];
  if (isReadRequest) {
    for (const [prefix, unblockAt] of _403blockedPaths) {
      if (pathPrefix.startsWith(prefix)) {
        if (Date.now() < unblockAt) {
          return new Response(JSON.stringify({ error: "path_blocked_403" }), { status: 403 });
        }
        _403blockedPaths.delete(prefix);
      }
    }
  }

  // 쿨다운 중: 코어 API(/me/*)는 통과, 검색/배치는 즉시 429
  if (cooldownRemaining > 2000 && !isCorePath) {
    return new Response(JSON.stringify({ error: "rate_limited_cooldown" }), { status: 429 });
  }
  if (cooldownRemaining > 0 && !isCorePath) {
    await new Promise((r) => setTimeout(r, cooldownRemaining));
  }

  try {
    const res = await fetchWithTimeout(url, options);

    // 403 처리: 해당 경로 prefix 5분간 블록
    if (res.status === 403 && !isCorePath) {
      if (isReadRequest) _403blockedPaths.set(pathPrefix, Date.now() + 5 * 60 * 1000);
      return res;
    }

    // 429 처리: 재시도 없이 즉시 포기 + 30초 전역 쿨다운
    if (res.status === 429) {
      _cooldownUntil = Date.now() + 30_000;
      return new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 });
    }
    return res;
  } catch {
    return new Response(JSON.stringify({ error: "fetch_error" }), { status: 500 });
  }
}

/** MusicBrainz 태그 중 장르인 것만 필터 */
const GENRE_KEYWORDS = [
  "pop", "rock", "jazz", "folk", "electronic", "electro", "hip-hop", "hip hop",
  "rap", "metal", "classical", "punk", "soul", "blues", "country", "reggae",
  "r&b", "rnb", "dance", "indie", "alternative", "ambient", "funk", "disco",
  "house", "techno", "trance", "dubstep", "drum and bass", "trap", "lo-fi", "lofi",
  "k-pop", "j-pop", "j-rock", "k-rock", "k-indie", "kpop", "jpop",
  "latin", "reggaeton", "salsa", "bossa", "afro", "world",
  "singer-songwriter", "singer/songwriter",
  "shoegaze", "post-punk", "new wave", "synth", "trip-hop", "post-rock",
  "grunge", "emo", "hardcore", "noise", "experimental",
  "gospel", "soundtrack", "celtic", "acoustic", "instrumental", "ballad",
  "chanson", "r&b", "neo-soul", "downtempo", "garage", "grime",
];
function isGenreTag(tag: string): boolean {
  const lower = tag.toLowerCase();
  return GENRE_KEYWORDS.some((kw) => lower.includes(kw));
}

/**
 * MusicBrainz에서 아티스트 태그(장르) 조회 (무료, API 키 불필요)
 */
export async function getMusicBrainzTags(artistName: string): Promise<string[]> {
  try {
    const q = encodeURIComponent(artistName);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      `https://musicbrainz.org/ws/2/artist/?query=${q}&fmt=json&limit=1`,
      { headers: { "User-Agent": "Moodify/1.0 (moodify-app)" }, signal: controller.signal },
    );
    clearTimeout(timeout);
    if (!res.ok) return [];
    const data = await res.json();
    const artist = data.artists?.[0];
    if (!artist) return [];
    return (artist.tags ?? [])
      .filter((t: any) => (t.count ?? 0) > 0 && isGenreTag(t.name ?? ""))
      .sort((a: any, b: any) => (b.count ?? 0) - (a.count ?? 0))
      .slice(0, 5)
      .map((t: any) => t.name?.toLowerCase() ?? "")
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * 아티스트 장르 보강: Spotify batch → Spotify search → MusicBrainz fallback
 */
// Development Mode: batch /artists?ids= → 403, search genres → 항상 비어있음
// 불필요한 API 호출을 건너뛰고 MusicBrainz로 직행
let _batchArtistsForbidden = true;
let _spotifyGenresUnavailable = true;
// 프로세스 레벨 장르 캐시 — 여러 라우트가 동시에 호출해도 한 번만 실행
const _genreCache = new Map<string, string[]>();
let _enrichRunning: Promise<void> | null = null;

export async function enrichArtistGenres(
  artists: { id: string; name: string; genres: string[] }[],
  headers: Record<string, string>,
  maxSearch: number = 5,
): Promise<void> {
  // 캐시에서 먼저 채우기
  for (const a of artists) {
    if (a.genres.length === 0 && _genreCache.has(a.id)) {
      a.genres = _genreCache.get(a.id)!;
    }
  }

  const needGenres = artists.filter((a) => a.genres.length === 0);
  if (needGenres.length === 0) return;

  // 다른 라우트에서 이미 실행 중이면 끝날 때까지 대기
  if (_enrichRunning) {
    await _enrichRunning;
    for (const a of artists) {
      if (a.genres.length === 0 && _genreCache.has(a.id)) {
        a.genres = _genreCache.get(a.id)!;
      }
    }
    if (artists.filter((a) => a.genres.length === 0).length === 0) return;
  }

  const _doEnrich = async () => {
  // 1) Spotify batch /artists?ids=
  if (!_batchArtistsForbidden) {
    const ids = needGenres.slice(0, 50).map((a) => a.id).join(",");
    const res = await spotifyFetch(`${SPOTIFY_API}/artists?ids=${ids}`, { headers });
    if (res.status === 403) {
      _batchArtistsForbidden = true;
    } else if (res.ok) {
      const data = await res.json();
      for (const a of data.artists ?? []) {
        if (a?.genres?.length > 0) {
          const match = needGenres.find((x) => x.id === a.id);
          if (match) { match.genres = a.genres; }
        }
      }
    }
  }

  // 2) Spotify search (skip if we already know genres are unavailable)
  let stillNeed = artists.filter((a) => a.genres.length === 0);
  if (stillNeed.length > 0 && !_spotifyGenresUnavailable) {
    const testArtist = stillNeed[0];
    const q = testArtist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
    if (q) {
      const params = new URLSearchParams({ q, type: "artist", limit: "1" });
      const res = await spotifyFetch(`${SPOTIFY_API}/search?${params}`, { headers });
      if (res.ok) {
        const data = await res.json();
        const item = data.artists?.items?.[0];
        if (item && (!item.genres || item.genres.length === 0)) {
          _spotifyGenresUnavailable = true;
        } else if (item?.genres?.length > 0) {
          const match = stillNeed.find((a) => a.id === item.id || a.name.toLowerCase() === item.name?.toLowerCase());
          if (match) match.genres = item.genres;
        }
      }
    }
  }

  // 3) MusicBrainz fallback
  stillNeed = artists.filter((a) => a.genres.length === 0);
  if (stillNeed.length > 0) {
    for (const artist of stillNeed.slice(0, maxSearch)) {
      const tags = await getMusicBrainzTags(artist.name);
      if (tags.length > 0) {
        artist.genres = tags;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  // 결과를 프로세스 캐시에 저장
  for (const a of artists) {
    if (a.genres.length > 0) _genreCache.set(a.id, a.genres);
  }
  }; // end _doEnrich

  _enrichRunning = _doEnrich();
  try { await _enrichRunning; } finally { _enrichRunning = null; }
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  album: {
    id: string;
    name: string;
    images: { url: string; width: number; height: number }[];
  };
  duration_ms: number;
  preview_url: string | null;
  uri: string;
  external_urls: { spotify: string };
  popularity?: number;
}

export interface RecommendationParams {
  seed_genres: string[];
  explicit_genres?: string[]; // 유저가 직접 선택한 장르 (이것만 검색)
  mood_keyword?: string; // 분위기 키워드 (검색어에 추가)
  target_energy?: number;
  target_valence?: number;
  target_danceability?: number;
  target_tempo?: number;
  limit?: number;
  year_range?: string; // e.g. "2020-2029"
}

/**
 * Spotify Recommendations API가 2024년 11월부터 폐지되어
 * Search API를 사용하여 장르 기반 추천을 구현합니다.
 * 각 장르별로 검색하고 결과를 섞어서 반환합니다.
 */
/** 곡 이름 정규화 (리마스터/라이브 등 접미사 제거, 같은 곡의 다른 버전 중복 방지) */
function normalizeTrackName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s*[-–—]\s*(remaster(ed)?|deluxe|bonus|live|remix|edit|version|ver\.|acoustic|radio|anniversary|expanded|special).*$/i, "")
    .replace(/\s*\((remaster(ed)?|deluxe|bonus|live|remix|edit|version|ver\.|acoustic|radio|anniversary|expanded|special|feat\.?)[^)]*\)/gi, "")
    .replace(/\s*\[(remaster(ed)?|deluxe|bonus|live|remix|edit|version|ver\.|acoustic|radio)[^\]]*\]/gi, "")
    .trim();
}

/** 곡 고유 키 생성 (name + primary artist) */
function trackDedupeKey(track: { name: string; artists: { name: string }[] }): string {
  const name = normalizeTrackName(track.name);
  const artist = (track.artists[0]?.name ?? "").toLowerCase();
  return `${name}::${artist}`;
}

export async function getRecommendations(
  accessToken: string,
  params: RecommendationParams
): Promise<{ tracks: SpotifyTrack[]; debugLog: string[] }> {
  const limit = params.limit ?? 20;
  const genres = params.seed_genres.slice(0, 5);
  const debugLog: string[] = [];
  const trackMap = new Map<string, SpotifyTrack>();
  // 곡 이름+아티스트 기반 중복 방지 (다른 앨범의 같은 곡 필터)
  const seenTrackKeys = new Set<string>();

  async function search(q: string) {
    const query = new URLSearchParams({
      q,
      type: "track",
      limit: "10",
      market: "KR",
    });

    const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const body = await res.text();
      debugLog.push(`q="${q}" status=${res.status} err=${body.slice(0, 100)}`);
      return;
    }

    const data = await res.json();
    const tracks: SpotifyTrack[] = (data.tracks?.items ?? []).filter(
      (t: any) => t.is_playable !== false
    );
    debugLog.push(`q="${q}" → ${tracks.length} tracks`);
    for (const track of tracks) {
      const key = trackDedupeKey(track);
      if (!trackMap.has(track.id) && !seenTrackKeys.has(key)) {
        seenTrackKeys.add(key);
        trackMap.set(track.id, track);
      }
    }
  }

  // 장르 → 대표 아티스트 풀 (매번 랜덤 3명 선택)
  const GENRE_POOL: Record<string, string[]> = {
    "pop": ["Taylor Swift", "Olivia Rodrigo", "Dua Lipa", "Billie Eilish", "Harry Styles", "Ariana Grande", "The Weeknd", "Bruno Mars", "Sabrina Carpenter", "Charli XCX"],
    "dance": ["Calvin Harris", "David Guetta", "Disclosure", "Dua Lipa dance", "Kygo", "Major Lazer", "Clean Bandit", "Joel Corry"],
    "edm": ["Martin Garrix", "Avicii", "Marshmello", "Illenium", "Zedd", "Porter Robinson", "ODESZA", "San Holo"],
    "disco": ["Bee Gees", "Donna Summer", "Dua Lipa disco", "Doja Cat disco", "Nile Rodgers", "Chic", "Gloria Gaynor", "Earth Wind Fire"],
    "acoustic": ["acoustic chill guitar", "Iron & Wine", "José González", "Nick Drake", "Damien Rice", "City and Colour", "Ray LaMontagne"],
    "ambient": ["Brian Eno ambient", "Tycho ambient", "Nils Frahm", "Stars of the Lid", "Tim Hecker", "Aphex Twin ambient"],
    "chill": ["Khruangbin", "Tom Misch", "FKJ", "Parcels", "Men I Trust", "Still Woozy", "boy pablo"],
    "study": ["lofi study beats", "jazz piano study", "focus ambient", "concentration music", "study chill beats"],
    "classical": ["Chopin", "Debussy", "Einaudi", "Bach cello", "Mozart", "Ravel", "Satie", "Rachmaninoff"],
    "dream-pop": ["Beach House dream pop", "Cigarettes After Sex", "Mazzy Star", "Alvvays", "Japanese Breakfast", "Warpaint", "DIIV"],
    "shoegaze": ["My Bloody Valentine loveless", "Slowdive souvlaki", "Cocteau Twins", "Ride shoegaze", "Nothing shoegaze", "Ringo Deathstarr"],
    "darkwave": ["Boy Harsher pain", "Drab Majesty", "Cold Cave darkwave", "Lebanon Hanover", "Perturbator", "She Past Away"],
    "industrial": ["Nine Inch Nails closer", "Ministry industrial", "HEALTH band", "Rammstein", "Front 242", "Skinny Puppy"],
    "post-punk": ["Joy Division", "Interpol", "Fontaines D.C.", "Preoccupations", "Protomartyr", "Shame band", "IDLES post-punk"],
    "funk": ["Vulfpeck", "Anderson .Paak funk", "Jamiroquai", "Thundercat", "Chromeo", "Lettuce funk", "Cory Wong"],
    "groove": ["Jamiroquai groove", "Parcels groove", "Franc Moody", "Purple Disco Machine", "Breakbot"],
    "soundtrack": ["Hans Zimmer", "Joe Hisaishi", "Ennio Morricone", "John Williams", "Alexandre Desplat", "Thomas Newman"],
    "post-rock": ["Sigur Rós", "Explosions in the Sky", "Mogwai", "Godspeed You", "This Will Destroy You", "Mono post-rock"],
    "synth-pop": ["The Weeknd synth", "Depeche Mode", "CHVRCHES", "Grimes", "M83", "Kavinsky", "Purity Ring"],
    "new-wave": ["Talking Heads", "The Cure", "New Order", "Tears for Fears", "Blondie", "Duran Duran"],
    "trip-hop": ["Massive Attack", "Portishead", "Morcheeba", "Tricky trip-hop", "Unkle", "Nightmares on Wax"],
    "lo-fi": ["lofi hip hop beats", "Nujabes", "Jinsang", "idealism lofi", "tomppabeats", "Shiloh Dynasty"],
    "k-pop": ["NewJeans", "aespa", "IVE", "SEVENTEEN", "Stray Kids", "LE SSERAFIM", "BLACKPINK", "BTS", "TWICE", "Red Velvet", "EXO", "(G)I-DLE", "NMIXX", "TXT", "ILLIT"],
    "k-indie": ["혁오", "잔나비", "실리카겔", "새소년", "The Black Skirts", "검정치마", "Nell", "이날치", "백예린", "선우정아", "SURL", "Guckkasten"],
    "k-rap": ["Jay Park", "pH-1", "Zico", "DEAN", "Epik High", "DPR LIVE", "GRAY", "BewhY", "Changmo", "Jvcki Wai"],
    "j-pop": ["YOASOBI", "Kenshi Yonezu", "Ado", "Fujii Kaze", "Vaundy", "King Gnu", "Aimer", "back number"],
    "j-rock": ["ONE OK ROCK", "RADWIMPS", "Asian Kung-Fu Generation", "BUMP OF CHICKEN", "Mrs. GREEN APPLE", "Yorushika"],
    "anime": ["YOASOBI anime", "LiSA anime", "Aimer anime", "Kenshi Yonezu anime", "TK from Ling Tosite Sigure"],
    "r-n-b": ["SZA", "Daniel Caesar", "Frank Ocean", "Brent Faiyaz", "H.E.R.", "Jhené Aiko", "Khalid", "Summer Walker", "Steve Lacy", "Kehlani"],
    "hip-hop": ["Kendrick Lamar", "Drake", "Tyler The Creator", "J. Cole", "Travis Scott", "21 Savage", "Baby Keem", "JID", "Denzel Curry", "Mac Miller"],
    "jazz": ["Robert Glasper", "Kamasi Washington", "Bill Evans", "Miles Davis", "Chet Baker", "John Coltrane", "Thelonious Monk", "Brad Mehldau", "Norah Jones jazz"],
    "blues": ["Gary Clark Jr", "Joe Bonamassa", "B.B. King", "John Mayer blues", "Stevie Ray Vaughan", "Muddy Waters"],
    "rock": ["Arctic Monkeys", "Foo Fighters", "Radiohead", "The Strokes", "Queens of the Stone Age", "Muse", "Red Hot Chili Peppers", "Nirvana", "Led Zeppelin"],
    "electronic": ["Fred again..", "Bicep", "Disclosure", "Caribou", "Four Tet", "Jamie xx", "Bonobo", "Moderat"],
    "indie": ["Mac DeMarco", "Tame Impala", "Bon Iver", "Radiohead indie", "Phoebe Bridgers", "The National", "Arcade Fire", "Mitski", "Alex G"],
    "indie-pop": ["girl in red", "Clairo", "beabadoobee", "Wallows", "Dayglow", "Declan McKenna", "Remi Wolf"],
    "metal": ["Metallica", "Gojira", "Spiritbox", "Deftones", "Tool", "Mastodon", "Bring Me The Horizon", "Architects"],
    "folk": ["Fleet Foxes", "Bon Iver folk", "Iron & Wine", "Sufjan Stevens", "Big Thief", "Adrianne Lenker", "Nick Drake folk"],
    "singer-songwriter": ["Phoebe Bridgers", "Elliott Smith", "Sufjan Stevens", "Adrianne Lenker", "Novo Amor", "Gregory Alan Isakov"],
    "latin": ["Bad Bunny", "Rosalía", "J Balvin", "Rauw Alejandro", "Karol G", "Peso Pluma", "Feid"],
    "reggaeton": ["Bad Bunny reggaeton", "Daddy Yankee", "Ozuna", "Rauw Alejandro", "Feid reggaeton"],
    "salsa": ["Marc Anthony salsa", "Héctor Lavoe", "Celia Cruz", "Willie Colón", "Rubén Blades"],
    "afrobeat": ["Burna Boy", "Wizkid", "Fela Kuti", "Davido", "Rema"],
    "afro-pop": ["Tems", "Ayra Starr", "CKay", "Fireboy DML", "Omah Lay"],
    "french-pop": ["Stromae", "Angèle", "Edith Piaf", "Aya Nakamura", "Indila"],
    "chanson": ["Edith Piaf chanson", "Jacques Brel", "Charles Aznavour", "Georges Brassens"],
    "reggae": ["Bob Marley", "Protoje", "Chronixx", "Damian Marley", "Koffee"],
    "world-music": ["Tinariwen", "Bombino", "Khruangbin world", "Ali Farka Touré", "Buena Vista Social Club"],
    "bossa-nova": ["João Gilberto", "Antonio Carlos Jobim", "Astrud Gilberto", "Stan Getz bossa"],
    "punk": ["Green Day", "The Clash", "IDLES", "Dead Kennedys", "Bad Religion", "The Offspring"],
    "hardcore": ["Knocked Loose", "Turnstile", "Converge", "Code Orange", "Every Time I Die"],
    "work-out": ["workout motivation", "gym playlist", "running beats", "workout hype music"],
    "sleep": ["sleep piano", "sleep sounds", "Marconi Union weighted", "sleeping music calm"],
    "piano": ["Ludovico Einaudi piano", "Yiruma", "Nils Frahm", "Ólafur Arnalds", "Joep Beving"],
    "soul": ["Erykah Badu", "D'Angelo", "Marvin Gaye", "Aretha Franklin", "Stevie Wonder", "Amy Winehouse"],
    "sad": ["Bon Iver sad", "Phoebe Bridgers sad", "Elliott Smith", "Radiohead sad", "Daughter sad"],
    "happy": ["Pharrell Williams Happy", "feel good music", "happy pop hits", "upbeat feel good"],
    "drum-and-bass": ["Chase & Status", "Sub Focus", "Andy C", "High Contrast", "Pendulum"],
    "dubstep": ["Skrillex", "Virtual Riot", "Excision", "MUST DIE dubstep", "Zomboy"],
    "trap": ["Travis Scott", "Future trap", "Metro Boomin", "Playboi Carti", "Young Thug"],
    "rap": ["Kendrick Lamar rap", "J. Cole", "Eminem", "Nas", "Jay-Z", "Kanye West"],
  };

  // 풀에서 랜덤 2명 선택 (API 호출 절감)
  const { shuffle } = await import("@/lib/utils");
  const pickArtists = (genre: string): string[] => {
    const pool = GENRE_POOL[genre];
    if (!pool) return [];
    return shuffle([...pool]).slice(0, 2);
  };

  const yearFilter = params.year_range ? ` year:${params.year_range}` : "";
  const moodSuffix = params.mood_keyword ? ` ${params.mood_keyword}` : "";

  // 유저가 장르를 직접 선택했으면 → 그 장르 아티스트만 검색
  // 장르 선택 안 했으면 → 분위기에서 파생된 장르 아티스트로 검색
  const searchGenres = params.explicit_genres?.length
    ? params.explicit_genres.slice(0, 3)
    : genres.slice(0, 3);

  // 장르별 랜덤 아티스트 3명씩 미리 뽑기
  const genreArtists = new Map<string, string[]>();
  for (const g of searchGenres) {
    genreArtists.set(g, pickArtists(g));
  }

  // 1차: 장르별 랜덤 아티스트 + 분위기 키워드
  for (const g of searchGenres) {
    if (trackMap.size >= limit * 2) break;
    const artists = genreArtists.get(g) ?? [];
    if (artists.length > 0) {
      for (const artist of artists) {
        if (trackMap.size >= limit * 2) break;
        await search(`${artist}${moodSuffix}${yearFilter}`);
      }
    } else {
      await search(`genre:${g}${moodSuffix}${yearFilter}`);
    }
  }

  // 2차: 부족하면 분위기 키워드 없이 재검색 (2장르 × 1아티스트)
  if (trackMap.size < limit) {
    for (const g of searchGenres.slice(0, 2)) {
      if (trackMap.size >= limit * 2) break;
      const artists = genreArtists.get(g) ?? [];
      if (artists.length > 0) {
        await search(`${artists[0]}${yearFilter}`);
      }
    }
  }

  // 3차: 여전히 부족하면 연대 필터도 제거
  if (trackMap.size < 5 && yearFilter) {
    for (const g of searchGenres.slice(0, 2)) {
      if (trackMap.size >= limit) break;
      const artists = genreArtists.get(g) ?? [];
      if (artists.length > 0) {
        await search(artists[0]);
      } else {
        await search(`genre:${g}`);
      }
    }
  }

  // 오디오 특성 기반 정렬 (타겟 값이 있을 때만)
  let allTracks = Array.from(trackMap.values());
  const hasTargets = params.target_energy !== undefined || params.target_valence !== undefined || params.target_danceability !== undefined;

  if (hasTargets && allTracks.length > 0) {
    try {
      // 배치로 오디오 특성 가져오기 (최대 100개)
      const ids = allTracks.map((t) => t.id).slice(0, 100).join(",");
      const afRes = await spotifyFetch(`${SPOTIFY_API}/audio-features?ids=${ids}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (afRes.ok) {
        const afData = await afRes.json();
        const featureMap = new Map<string, { energy: number; valence: number; danceability: number; tempo: number }>();
        for (const f of afData.audio_features ?? []) {
          if (f) featureMap.set(f.id, { energy: f.energy, valence: f.valence, danceability: f.danceability, tempo: f.tempo });
        }

        // 타겟과의 거리 계산하여 정렬
        allTracks = allTracks.map((track) => {
          const features = featureMap.get(track.id);
          if (!features) return { ...track, _score: 1 };
          let score = 0;
          let count = 0;
          if (params.target_energy !== undefined) { score += Math.abs(features.energy - params.target_energy); count++; }
          if (params.target_valence !== undefined) { score += Math.abs(features.valence - params.target_valence); count++; }
          if (params.target_danceability !== undefined) { score += Math.abs(features.danceability - params.target_danceability); count++; }
          if (params.target_tempo !== undefined) { score += Math.abs((features.tempo - params.target_tempo) / 200); count++; }
          return { ...track, _score: count > 0 ? score / count : 0.5 };
        }).sort((a: any, b: any) => (a._score ?? 1) - (b._score ?? 1));

        debugLog.push(`audio-features: scored ${featureMap.size}/${allTracks.length} tracks`);
      } else {
        debugLog.push(`audio-features: skipped (status=${afRes.status})`);
        // 폴백: 인기도 순
        allTracks.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
      }
    } catch {
      debugLog.push("audio-features: skipped (error)");
      allTracks.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
    }
  } else {
    // 타겟 없으면 인기도 순
    allTracks.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  }

  const shuffled = shuffle(allTracks.slice(0, Math.max(limit * 2, allTracks.length)));

  return { tracks: shuffled.slice(0, limit), debugLog };
}

/** Spotify API 응답에서 SpotifyTrack 추출 (서버 사이드 공통 유틸) */
export function extractTrack(item: any): (SpotifyTrack & { added_at?: string }) | null {
  const track = item?.track ?? item?.item ?? item;
  if (!track?.id || !track?.uri || !track?.name || track.is_local) return null;
  // 재생 불가 트랙 제외 (is_playable가 명시적으로 false인 경우만)
  if (track.is_playable === false) return null;

  return {
    id: track.id,
    name: track.name,
    artists: (track.artists ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
    })),
    album: {
      id: track.album?.id ?? "",
      name: track.album?.name ?? "",
      images: track.album?.images ?? [],
    },
    duration_ms: track.duration_ms ?? 0,
    preview_url: track.preview_url ?? null,
    uri: track.uri,
    external_urls: track.external_urls ?? {},
    popularity: track.popularity ?? undefined,
    added_at: item?.added_at,
  };
}

export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatTotalDuration(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (hours > 0) return `약 ${hours}시간 ${minutes}분`;
  return `${minutes}분`;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}
