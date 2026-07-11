// =====================
// 🎬 HOME PAGE LOGIC
// =====================

// ---- Theme ----
function initTheme() {
  const btn = document.getElementById("themeBtn");
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.body.classList.add("light");
    btn.textContent = "☀️";
  }
  btn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    const isLight = document.body.classList.contains("light");
    btn.textContent = isLight ? "☀️" : "🌙";
    localStorage.setItem("theme", isLight ? "light" : "dark");
  });
}

// ---- Auth slot ----
function initAuthSlot() {
  const slot = document.getElementById("authSlot");
  const email = localStorage.getItem("user_email");
  const name = localStorage.getItem("user_name");
  if (!email) return;

  const display = name || email.split("@")[0];
  const initial = display.charAt(0).toUpperCase();
  slot.innerHTML = `
    <span class="user-chip" id="userChip" title="خروج از حساب">
      <span class="avatar">${initial}</span>
      <span>${display}</span>
    </span>`;

  document.getElementById("userChip").addEventListener("click", async () => {
    try {
      if (window.supabase) {
        const c = window.supabase.createClient(
          "https://jitswbdnbpjluoiupntx.supabase.co",
          "sb_publishable_6cEG1PMf2PRgIPoIz7TxQQ_HOT_mKab"
        );
        await c.auth.signOut();
      }
    } catch (_) {}
    ["user_session", "user_id", "user_email", "user_name"].forEach((k) =>
      localStorage.removeItem(k)
    );
    location.reload();
  });
}

// ---- Helpers ----
function mediaType(item) {
  return item.media_type || (item.title ? "movie" : "tv");
}
function titleOf(item) {
  return item.title || item.name || "بدون عنوان";
}
function yearOf(item) {
  const d = item.release_date || item.first_air_date || "";
  return d ? d.slice(0, 4) : "—";
}
function ratingOf(item) {
  return item.vote_average ? item.vote_average.toFixed(1) : "—";
}
function detailUrl(item) {
  return `./details.html?type=${mediaType(item)}&id=${item.id}`;
}

function cardHtml(item) {
  const poster = TMDB.poster(item.poster_path, true);
  const typeLabel = mediaType(item) === "tv" ? "سریال" : "فیلم";
  const posterHtml = poster
    ? `<img class="card__poster" loading="lazy" src="${poster}" alt="${titleOf(item)}">`
    : `<div class="card__poster placeholder">🎬</div>`;
  return `
    <a class="card" href="${detailUrl(item)}">
      ${posterHtml}
      <span class="card__badge">★ ${ratingOf(item)}</span>
      <span class="card__type">${typeLabel}</span>
      <div class="card__body">
        <p class="card__title">${titleOf(item)}</p>
        <span class="card__year">${yearOf(item)}</span>
      </div>
    </a>`;
}

function skeletons(n = 8) {
  return Array.from({ length: n }, () => `<div class="skeleton"></div>`).join("");
}

function renderRow(id, items) {
  const el = document.getElementById(id);
  if (!el) return;
  const list = (items || []).filter((i) => mediaType(i) !== "person");
  if (!list.length) {
    el.innerHTML = `<p class="state">موردی یافت نشد.</p>`;
    return;
  }
  el.innerHTML = list.map(cardHtml).join("");
}

// ---- Hero ----
function renderHero(item) {
  if (!item) return;
  const hero = document.getElementById("hero");
  hero.style.display = "flex";
  document.getElementById("heroBg").style.backgroundImage =
    `url(${TMDB.backdrop(item.backdrop_path, true) || TMDB.poster(item.poster_path)})`;
  document.getElementById("heroBadge").textContent =
    mediaType(item) === "tv" ? "سریال برتر امروز" : "فیلم برتر امروز";
  document.getElementById("heroTitle").textContent = titleOf(item);
  document.getElementById("heroMeta").innerHTML = `
    <span class="rating">★ ${ratingOf(item)}</span>
    <span>${yearOf(item)}</span>
    <span>${mediaType(item) === "tv" ? "سریال" : "فیلم"}</span>`;
  document.getElementById("heroOverview").textContent =
    item.overview || "خلاصه‌ای برای این عنوان موجود نیست.";
  document.getElementById("heroDetailsBtn").onclick = () => {
    location.href = detailUrl(item);
  };
}

// ---- Search ----
function initSearch() {
  const input = document.getElementById("searchInput");
  const section = document.getElementById("searchSection");
  const results = document.getElementById("searchResults");
  let timer;

  input.addEventListener("input", () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (!q) {
      section.style.display = "none";
      return;
    }
    timer = setTimeout(async () => {
      section.style.display = "block";
      results.innerHTML = skeletons(6);
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      try {
        const data = await TMDB.search(q);
        renderRow("searchResults", data.results);
      } catch (e) {
        results.innerHTML = `<p class="state">خطا در جستجو.</p>`;
      }
    }, 400);
  });
}

// ---- Load content ----
async function loadContent() {
  const rows = [
    "rowTrending", "rowMoviesPopular", "rowMoviesTop",
    "rowMoviesNow", "rowTvPopular", "rowTvTop",
  ];
  rows.forEach((id) => (document.getElementById(id).innerHTML = skeletons()));

  try {
    const [trending, mPop, mTop, mNow, tvPop, tvTop] = await Promise.all([
      TMDB.trending("week"),
      TMDB.moviesPopular(),
      TMDB.moviesTopRated(),
      TMDB.moviesNowPlaying(),
      TMDB.tvPopular(),
      TMDB.tvTopRated(),
    ]);

    const trend = trending.results.filter((i) => mediaType(i) !== "person");
    renderHero(trend.find((i) => i.backdrop_path) || trend[0]);
    renderRow("rowTrending", trend);
    renderRow("rowMoviesPopular", mPop.results);
    renderRow("rowMoviesTop", mTop.results);
    renderRow("rowMoviesNow", mNow.results);
    renderRow("rowTvPopular", tvPop.results);
    renderRow("rowTvTop", tvTop.results);
  } catch (e) {
    console.error(e);
    if (e.message === "TMDB_NOT_CONFIGURED") {
      showConfigWarning();
    } else {
      document.getElementById("rowTrending").innerHTML =
        `<p class="state">خطا در دریافت اطلاعات از TMDB.</p>`;
    }
  }
}

function showConfigWarning() {
  document.getElementById("configWarning").style.display = "block";
  document.querySelectorAll(".row").forEach((r) => (r.innerHTML = ""));
  document.querySelectorAll(".section").forEach((s) => {
    if (s.id !== "searchSection") s.style.display = "none";
  });
}

// ---- Init ----
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initAuthSlot();
  initSearch();

  if (!TMDB.isConfigured()) {
    showConfigWarning();
    return;
  }
  loadContent();
});
