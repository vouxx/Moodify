const SPOTIFY_API = "https://api.spotify.com/v1";

/**
 * 전역 rate limit 쿨다운 — 429 발생 시 모든 요청을 일시 중단
 */
let _cooldownUntil = 0;
let _queue: Promise<void> = Promise.resolve();

export function spotifyFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const job = _queue.then(() => _spotifyFetchInner(url, options));
  _queue = job.then(
    () => new Promise((r) => setTimeout(r, 100)),
    () => new Promise((r) => setTimeout(r, 100)),
  );
  return job;
}

async function _spotifyFetchInner(url: string, options: RequestInit): Promise<Response> {
  // 쿨다운 중이면 대기 후 시도 (즉시 실패 대신)
  const cooldownRemaining = _cooldownUntil - Date.now();
  if (cooldownRemaining > 0) {
    await new Promise((r) => setTimeout(r, Math.min(cooldownRemaining, 3000)));
  }

  const res = await fetch(url, options);
  if (res.status === 429) {
    const retryAfter = parseInt(res.headers.get("Retry-After") ?? "3", 10);
    _cooldownUntil = Date.now() + retryAfter * 1000;
    // 1회 재시도
    await new Promise((r) => setTimeout(r, Math.min(retryAfter * 1000, 3000)));
    const retry = await fetch(url, options);
    if (retry.status !== 429) return retry;
    return new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 });
  }
  return res;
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
export async function getRecommendations(
  accessToken: string,
  params: RecommendationParams
): Promise<{ tracks: SpotifyTrack[]; debugLog: string[] }> {
  const limit = params.limit ?? 20;
  const genres = params.seed_genres.slice(0, 5);
  const debugLog: string[] = [];
  const trackMap = new Map<string, SpotifyTrack>();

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
    const tracks: SpotifyTrack[] = data.tracks?.items ?? [];
    debugLog.push(`q="${q}" → ${tracks.length} tracks`);
    for (const track of tracks) {
      if (!trackMap.has(track.id)) {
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

  // 풀에서 랜덤 3명 선택
  const { shuffle } = await import("@/lib/utils");
  const pickArtists = (genre: string): string[] => {
    const pool = GENRE_POOL[genre];
    if (!pool) return [];
    return shuffle([...pool]).slice(0, 3);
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

  // 2차: 부족하면 분위기 키워드 없이 재검색
  if (trackMap.size < limit) {
    for (const g of searchGenres) {
      if (trackMap.size >= limit * 2) break;
      const artists = genreArtists.get(g) ?? [];
      for (const artist of artists.slice(0, 2)) {
        if (trackMap.size >= limit * 2) break;
        await search(`${artist}${yearFilter}`);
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

  // 인기도 순 정렬 → 셔플
  const allTracks = Array.from(trackMap.values())
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  const shuffled = shuffle(allTracks.slice(0, Math.max(limit * 2, allTracks.length)));

  return { tracks: shuffled.slice(0, limit), debugLog };
}

/** Spotify API 응답에서 SpotifyTrack 추출 (서버 사이드 공통 유틸) */
export function extractTrack(item: any): (SpotifyTrack & { added_at?: string }) | null {
  const track = item?.track ?? item?.item ?? item;
  if (!track?.id || !track?.uri || !track?.name || track.is_local) return null;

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
