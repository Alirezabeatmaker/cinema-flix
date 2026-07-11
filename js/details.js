// =====================
// 🎬 DETAILS PAGE LOGIC
// =====================

function initTheme() {
  const btn = document.getElementById("themeBtn");
  if (localStorage.getItem("theme") === "light") {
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

function getParams() {
  const p = new URLSearchParams(location.search);
  return { type: p.get("type"), id: p.get("id") };
}

function showError(msg) {
  document.getElementById("loader").style.display = "none";
  document.getElementById("content").style.display = "none";
  const err = document.getElementById("errorState");
  err.style.display = "block";
  if (msg) document.getElementById("errorText").textContent = msg;
}

function fmtRuntime(min) {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} ساعت و ${m} دقیقه` : `${m} دقیقه`;
}

function pickTrailer(videos) {
  if (!videos || !videos.results) return null;
  const yt = videos.results.filter((v) => v.site === "YouTube");
  return (
    yt.find((v) => v.type === "Trailer" && v.official) ||
    yt.find((v) => v.type === "Trailer") ||
    yt.find((v) => v.type === "Teaser") ||
    yt[0]
  );
}

function cardHtml(item, type) {
  const poster = TMDB.poster(item.poster_path, true);
  const title = item.title || item.name || "بدون عنوان";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4) || "—";
  const rating = item.vote_average ? item.vote_average.toFixed(1) : "—";
  const posterHtml = poster
    ? `<img class="card__poster" loading="lazy" src="${poster}" alt="${title}">`
    : `<div class="card__poster placeholder">🎬</div>`;
  return `
    <a class="card" href="./details.html?type=${type}&id=${item.id}">
      ${posterHtml}
      <span class="card__badge">★ ${rating}</span>
      <div class="card__body">
        <p class="card__title">${title}</p>
        <span class="card__year">${year}</span>
      </div>
    </a>`;
}

function render(data, type) {
  const title = data.title || data.name;
  document.title = `${title} | سینمافلیکس`;

  // Backdrop + poster
  document.getElementById("detailBg").style.backgroundImage =
    `url(${TMDB.backdrop(data.backdrop_path) || ""})`;
  const posterEl = document.getElementById("detailPoster");
  const poster = TMDB.poster(data.poster_path);
  if (poster) {
    posterEl.src = poster;
    posterEl.alt = title;
  } else {
    posterEl.style.display = "none";
  }

  document.getElementById("detailTitle").textContent = title;

  if (data.tagline) {
    const t = document.getElementById("detailTagline");
    t.textContent = data.tagline;
    t.style.display = "block";
  }

  // Meta
  const year = (data.release_date || data.first_air_date || "").slice(0, 4);
  const rating = data.vote_average ? data.vote_average.toFixed(1) : "—";
  const meta = [
    `<span class="rating">★ ${rating}</span>`,
    year ? `<span>${year}</span>` : "",
    `<span>${type === "tv" ? "سریال" : "فیلم"}</span>`,
  ];
  if (type === "movie") {
    const rt = fmtRuntime(data.runtime);
    if (rt) meta.push(`<span>${rt}</span>`);
  } else {
    if (data.number_of_seasons)
      meta.push(`<span>${data.number_of_seasons} فصل</span>`);
    if (data.number_of_episodes)
      meta.push(`<span>${data.number_of_episodes} قسمت</span>`);
  }
  document.getElementById("detailMeta").innerHTML = meta.filter(Boolean).join("");

  // Genres
  document.getElementById("detailGenres").innerHTML = (data.genres || [])
    .map((g) => `<span class="genre-tag">${g.name}</span>`)
    .join("");

  document.getElementById("detailOverview").textContent =
    data.overview || "خلاصه‌ای برای این عنوان موجود نیست.";

  // Trailer
  const trailer = pickTrailer(data.videos);
  if (trailer) {
    document.getElementById("trailerSection").style.display = "block";
    document.getElementById("trailerFrame").src =
      `https://www.youtube.com/embed/${trailer.key}`;
  }

  // Cast
  const cast = (data.credits && data.credits.cast) || [];
  if (cast.length) {
    document.getElementById("castSection").style.display = "block";
    document.getElementById("castRow").innerHTML = cast
      .slice(0, 15)
      .map((p) => {
        const img = TMDB.profile(p.profile_path);
        const pic = img
          ? `<img loading="lazy" src="${img}" alt="${p.name}">`
          : `<div class="ph">👤</div>`;
        return `<div class="cast-card">${pic}
          <div class="name">${p.name}</div>
          <div class="role">${p.character || ""}</div></div>`;
      })
      .join("");
  }

  // Similar / recommendations
  let similar = (data.recommendations && data.recommendations.results) || [];
  if (!similar.length) similar = (data.similar && data.similar.results) || [];
  if (similar.length) {
    document.getElementById("similarSection").style.display = "block";
    document.getElementById("similarRow").innerHTML = similar
      .slice(0, 14)
      .map((i) => cardHtml(i, type))
      .join("");
  }

  document.getElementById("loader").style.display = "none";
  document.getElementById("content").style.display = "block";

  setupDownload(title);
}

function setupDownload(title) {
  const downloadBtn = document.getElementById("downloadBtn");
  const watchBtn = document.getElementById("watchBtn");
  const modal = document.getElementById("subModal");
  const modalClose = document.getElementById("subModalClose");
  const modalText = document.getElementById("subModalText");

  const openModal = () => modal.classList.add("show");
  const closeModal = () => modal.classList.remove("show");

  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (window.Subscription && Subscription.isActive()) {
        downloadBtn.textContent = "⏬ در حال آماده‌سازی دانلود…";
        setTimeout(() => (downloadBtn.textContent = "⬇ دانلود"), 2500);
      } else {
        modalText.textContent =
          `برای دانلود «${title}» باید اشتراک فعال داشته باشید. لطفاً یکی از پلن‌های اشتراک را تهیه کنید.`;
        openModal();
      }
    });
  }
  if (watchBtn) {
    watchBtn.addEventListener("click", () => {
      const trailer = document.getElementById("trailerSection");
      if (trailer && trailer.style.display !== "none") {
        trailer.scrollIntoView({ behavior: "smooth" });
      } else {
        modalText.textContent =
          `برای پخش آنلاین «${title}» باید اشتراک فعال داشته باشید.`;
        if (!(window.Subscription && Subscription.isActive())) openModal();
      }
    });
  }
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
}

document.addEventListener("DOMContentLoaded", async () => {
  initTheme();

  if (!TMDB.isConfigured()) {
    showError("کلید TMDB تنظیم نشده است. لطفاً js/config.js را پر کنید.");
    return;
  }

  const { type, id } = getParams();
  if (!type || !id || !["movie", "tv"].includes(type)) {
    showError("آدرس نامعتبر است.");
    return;
  }

  try {
    const data = await TMDB.details(type, id);
    render(data, type);
  } catch (e) {
    console.error(e);
    showError("دریافت اطلاعات از TMDB ممکن نشد.");
  }
});
