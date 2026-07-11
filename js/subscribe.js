// =====================
// 💳 SUBSCRIBE PAGE LOGIC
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

function renderStatus() {
  const box = document.getElementById("subStatus");
  if (Subscription.isActive()) {
    const s = Subscription.get();
    box.style.display = "block";
    box.innerHTML = `✅ اشتراک «${s.planName}» شما فعال است — اعتبار تا ${Subscription.expiryDate()}`;
  } else {
    box.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderStatus();

  const modal = document.getElementById("buyModal");
  const modalText = document.getElementById("buyModalText");
  const closeBtn = document.getElementById("buyModalClose");

  document.querySelectorAll(".plan [data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sub = Subscription.activate(btn.dataset.plan);
      if (!sub) return;
      modalText.innerHTML =
        `اشتراک «${sub.planName}» با موفقیت فعال شد. اعتبار تا <b>${Subscription.expiryDate()}</b>.<br>اکنون می‌توانید همه عناوین را دانلود کنید.`;
      modal.classList.add("show");
      renderStatus();
    });
  });

  closeBtn.addEventListener("click", () => modal.classList.remove("show"));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("show"); });
});
