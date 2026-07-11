// =====================
// 🎬 TMDB CONFIG
// =====================
// کلید API را از https://www.themoviedb.org/settings/api دریافت کنید
// می‌توانید از v3 API Key یا v4 Read Access Token (Bearer) استفاده کنید.

const TMDB_CONFIG = {
  // v3 API key (string) — اگر از Bearer token استفاده می‌کنید این را خالی بگذارید
  API_KEY: "79aecf24d726a033852a86cae4b23b9b",

  // v4 Read Access Token (Bearer). در صورت پر بودن، به جای API_KEY استفاده می‌شود.
  ACCESS_TOKEN: "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI3OWFlY2YyNGQ3MjZhMDMzODUyYTg2Y2FlNGIyM2I5YiIsIm5iZiI6MTc4MjIzODUxNi42MTIsInN1YiI6IjZhM2FjZDM0OTgyZmE4NTM4ZWVjMTM2MyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.LAy4vkl5edCyxCuH5fHUo4LePAThFikhEC11CYs5o48",

  // آدرس پایه‌ی API
  BASE_URL: "https://api.themoviedb.org/3",

  // آدرس پایه‌ی تصاویر
  IMAGE_BASE: "https://image.tmdb.org/t/p",

  // زبان محتوا (fa-IR برای فارسی)
  LANGUAGE: "fa-IR",

  // منطقه برای محتوای محلی
  REGION: "IR",
};

// اندازه‌های رایج تصویر
const IMG_SIZES = {
  poster: "w500",
  posterSmall: "w342",
  backdrop: "original",
  backdropMedium: "w1280",
  profile: "w185",
};

window.TMDB_CONFIG = TMDB_CONFIG;
window.IMG_SIZES = IMG_SIZES;
