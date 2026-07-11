// =====================
// 🔐 SHARED AUTH CORE
// (loaded by Login, Register, Reset-Password pages)
// =====================

const AUTH = (() => {
  const supabaseUrl = "https://jitswbdnbpjluoiupntx.supabase.co";
  const supabaseKey = "sb_publishable_6cEG1PMf2PRgIPoIz7TxQQ_HOT_mKab";
  const client = window.supabase.createClient(supabaseUrl, supabaseKey);

  // مسیر صفحه‌ی اصلی سایت نسبت به صفحات auth (که یک پوشه عمیق‌ترند)
  const HOME = "../index.html";
  const homeAbsolute = () => new URL(HOME, location.href).href;

  // ---- Character rules ----
  // فقط کاراکترهای چاپی اَسکی به‌جز فاصله (یعنی بدون فاصله/نیم‌فاصله/حروف فارسی و سایر زبان‌ها)
  const ASCII_BAD = /[^\x21-\x7E]/;
  const ASCII_BAD_G = /[^\x21-\x7E]/g;
  // نام: فقط حروف انگلیسی و فاصله
  const NAME_BAD = /[^a-zA-Z ]/;
  const NAME_BAD_G = /[^a-zA-Z ]/g;

  const MESSAGES = {
    email: "❌ ایمیل فقط می‌تواند شامل حروف و اعداد انگلیسی و نمادها باشد (بدون فاصله یا حروف فارسی)",
    password: "❌ رمز عبور فقط می‌تواند شامل حروف و اعداد انگلیسی و نمادهای خاص باشد (بدون فاصله یا حروف فارسی)",
    name: "❌ نام فقط می‌تواند شامل حروف انگلیسی باشد",
  };

  // محدود کردن ورودی به کاراکترهای مجاز + نمایش خطا در باکس قرمز
  function guardField(input, kind, showError) {
    if (!input) return;
    const single = kind === "name" ? NAME_BAD : ASCII_BAD;
    const global = kind === "name" ? NAME_BAD_G : ASCII_BAD_G;
    const msg = MESSAGES[kind];

    input.addEventListener("keypress", (e) => {
      const ch = e.key && e.key.length === 1 ? e.key : "";
      if (ch && single.test(ch)) {
        e.preventDefault();
        showError(msg);
      }
    });

    // پوشش paste / drop / ورودی موبایل
    input.addEventListener("input", () => {
      const cleaned = input.value.replace(global, "");
      if (cleaned !== input.value) {
        input.value = cleaned;
        showError(msg);
      }
    });
  }

  // ---- Validators ----
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  function validatePassword(password) {
    const errors = [];
    if (password.length < 8) errors.push("حداقل ۸ کاراکتر لازم است");
    if (!/\d/.test(password)) errors.push("باید حداقل یک عدد (۰-۹) داشته باشد");
    if (!/[a-z]/i.test(password)) errors.push("باید حداقل یک حرف (a-z) داشته باشد");
    return errors;
  }

  // ---- Theme ----
  function initTheme() {
    const btn = document.getElementById("themeBtn");
    if (!btn) return;
    const icon = btn.querySelector(".toggle__icon");
    const apply = (theme) => {
      document.body.classList.remove("dark", "light");
      document.body.classList.add(theme);
      localStorage.setItem("theme", theme);
      if (icon) icon.textContent = theme === "light" ? "☀️" : "🌙";
    };
    apply(localStorage.getItem("theme") || "dark");
    btn.addEventListener("click", () => {
      apply(document.body.classList.contains("light") ? "dark" : "light");
    });
  }

  // ---- Floating labels ----
  function setupFloatingLabels() {
    document.querySelectorAll(".styled-input__input").forEach((input) => {
      const label = input.closest(".styled-input")?.querySelector(".styled-input__label");
      if (!label) return;
      const sync = () =>
        input.value.trim() ? label.classList.add("active") : label.classList.remove("active");
      sync();
      input.addEventListener("focus", () => label.classList.add("active"));
      input.addEventListener("blur", sync);
      input.addEventListener("input", sync);
    });
  }

  // ---- Password eye toggle ----
  function setupPasswordToggle(toggle, input) {
    if (!toggle || !input) return;
    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      input.setAttribute("type", input.getAttribute("type") === "password" ? "text" : "password");
      toggle.classList.toggle("active");
    });
  }

  // ---- Social OAuth ----
  const PROVIDERS = {
    google: "google",
    facebook: "facebook",
    linkedin: "linkedin_oidc",
    x: "twitter",
    github: "github",
  };

  function bindSocial(showError) {
    document.querySelectorAll(".social-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.provider;
        const provider = PROVIDERS[key];
        if (!provider) return;
        btn.disabled = true;
        try {
          const { error } = await client.auth.signInWithOAuth({
            provider,
            options: { redirectTo: homeAbsolute() },
          });
          if (error) {
            showError(`❌ ورود با ${key} در حال حاضر فعال نیست (${error.message})`);
            btn.disabled = false;
          }
        } catch (err) {
          showError(`❌ ورود با ${key} ممکن نشد`);
          btn.disabled = false;
        }
      });
    });
  }

  // ---- Title animation ----
  function animateTitle(el, text) {
    if (!el) return;
    setTimeout(() => {
      el.innerHTML = text
        .split("")
        .map((c, i) => `<span class="title-char" style="animation-delay:${i * 0.06}s">${c === " " ? "&nbsp;" : c}</span>`)
        .join("");
    }, 100);
  }

  return {
    client,
    HOME,
    homeAbsolute,
    guardField,
    isValidEmail,
    validatePassword,
    initTheme,
    setupFloatingLabels,
    setupPasswordToggle,
    bindSocial,
    animateTitle,
  };
})();

window.AUTH = AUTH;
