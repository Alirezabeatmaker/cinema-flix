// =====================
// 🎬 TMDB API LAYER
// =====================

const TMDB = (() => {
  const cfg = window.TMDB_CONFIG;

  function isConfigured() {
    return Boolean(cfg.ACCESS_TOKEN || cfg.API_KEY);
  }

  function buildUrl(path, params = {}) {
    const url = new URL(cfg.BASE_URL + path);
    url.searchParams.set("language", cfg.LANGUAGE);
    if (!cfg.ACCESS_TOKEN && cfg.API_KEY) {
      url.searchParams.set("api_key", cfg.API_KEY);
    }
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
    return url.toString();
  }

  async function request(path, params = {}) {
    if (!isConfigured()) {
      throw new Error("TMDB_NOT_CONFIGURED");
    }
    const headers = { accept: "application/json" };
    if (cfg.ACCESS_TOKEN) {
      headers.Authorization = `Bearer ${cfg.ACCESS_TOKEN}`;
    }
    const res = await fetch(buildUrl(path, params), { headers });
    if (!res.ok) {
      throw new Error(`TMDB request failed: ${res.status}`);
    }
    return res.json();
  }

  // Image helpers
  function img(path, size) {
    if (!path) return null;
    return `${cfg.IMAGE_BASE}/${size}${path}`;
  }
  const poster = (p, small = false) =>
    img(p, small ? IMG_SIZES.posterSmall : IMG_SIZES.poster);
  const backdrop = (p, medium = false) =>
    img(p, medium ? IMG_SIZES.backdropMedium : IMG_SIZES.backdrop);
  const profile = (p) => img(p, IMG_SIZES.profile);

  // Endpoints
  return {
    isConfigured,
    poster,
    backdrop,
    profile,

    trending: (window = "day") =>
      request(`/trending/all/${window}`),

    moviesPopular: (page = 1) =>
      request("/movie/popular", { page, region: cfg.REGION }),
    moviesTopRated: (page = 1) =>
      request("/movie/top_rated", { page, region: cfg.REGION }),
    moviesNowPlaying: (page = 1) =>
      request("/movie/now_playing", { page, region: cfg.REGION }),
    moviesUpcoming: (page = 1) =>
      request("/movie/upcoming", { page, region: cfg.REGION }),

    tvPopular: (page = 1) => request("/tv/popular", { page }),
    tvTopRated: (page = 1) => request("/tv/top_rated", { page }),
    tvAiringToday: (page = 1) => request("/tv/airing_today", { page }),

    search: (query, page = 1) =>
      request("/search/multi", { query, page, include_adult: false }),

    discoverByGenre: (mediaType, genreId, page = 1) =>
      request(`/discover/${mediaType}`, {
        with_genres: genreId,
        page,
        sort_by: "popularity.desc",
        include_adult: false,
      }),

    genres: (mediaType) => request(`/genre/${mediaType}/list`),

    details: (mediaType, id) =>
      request(`/${mediaType}/${id}`, {
        append_to_response: "credits,videos,similar,recommendations",
      }),
  };
})();

window.TMDB = TMDB;
