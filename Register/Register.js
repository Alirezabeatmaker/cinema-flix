// ===== Register Page =====
document.addEventListener("DOMContentLoaded", () => {
  AUTH.initTheme();
  AUTH.setupFloatingLabels();
  AUTH.animateTitle(document.querySelector(".form__title"), "REGISTER");

  const form = document.getElementById("registerForm");
  const registerBtn = document.getElementById("registerBtn");
  const regName = document.getElementById("regName");
  const regEmail = document.getElementById("regEmail");
  const regPassword = document.getElementById("regPassword");
  const regConfirmPassword = document.getElementById("regConfirmPassword");
  const passwordRequirements = document.getElementById("passwordRequirements");
  const strengthBar = document.getElementById("strengthBar");
  const strengthText = document.getElementById("strengthText");
  const errorMsg = document.getElementById("regErrorMsg");
  const successMsg = document.getElementById("regSuccessMsg");

  AUTH.setupPasswordToggle(document.getElementById("toggleRegPassword"), regPassword);
  AUTH.setupPasswordToggle(document.getElementById("toggleRegConfirmPassword"), regConfirmPassword);

  function showError(message) {
    successMsg.classList.remove("show");
    errorMsg.innerHTML = message;
    errorMsg.classList.remove("show");
    void errorMsg.offsetWidth;
    errorMsg.classList.add("show");
    errorMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function showSuccess(message) {
    errorMsg.classList.remove("show");
    successMsg.innerHTML = message;
    successMsg.classList.add("show");
  }

  // ---- Input guards (English-only) ----
  AUTH.guardField(regName, "name", showError);
  AUTH.guardField(regEmail, "email", showError);
  AUTH.guardField(regPassword, "password", showError);
  AUTH.guardField(regConfirmPassword, "password", showError);
  [regName, regEmail, regConfirmPassword].forEach((i) =>
    i.addEventListener("input", () => errorMsg.classList.remove("show"))
  );

  // ---- Password strength + requirements ----
  const requirements = {
    length: { icon: document.getElementById("req-length-icon"), test: (p) => p.length >= 8, required: true },
    number: { icon: document.getElementById("req-number-icon"), test: (p) => /\d/.test(p), required: true },
    letter: { icon: document.getElementById("req-letter-icon"), test: (p) => /[a-z]/i.test(p), required: true },
    uppercase: { icon: document.getElementById("req-uppercase-icon"), test: (p) => /[A-Z]/.test(p), required: false },
    special: { icon: document.getElementById("req-special-icon"), test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p), required: false },
  };

  function resetRequirements() {
    Object.values(requirements).forEach((req) => {
      if (!req.icon) return;
      req.icon.closest(".req-item").classList.remove("met");
      req.icon.textContent = "○";
    });
  }
  function updateRequirements(password) {
    Object.values(requirements).forEach((req) => {
      if (!req.icon) return;
      const item = req.icon.closest(".req-item");
      if (req.test(password)) {
        item.classList.add("met");
        req.icon.textContent = "✓";
      } else {
        item.classList.remove("met");
        req.icon.textContent = "○";
      }
    });
  }
  function calcStrength(p) {
    let s = 0;
    if (p.length >= 8) s++;
    if (p.length >= 12) s++;
    if (/\d/.test(p)) s++;
    if (/[a-z]/.test(p)) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(p)) s++;
    return s;
  }
  function updateStrength(p) {
    const score = calcStrength(p);
    let color = "#ff6b6b", text = "بسیار ضعیف";
    if (score >= 1) { color = "#ffa94d"; text = "ضعیف"; }
    if (score >= 2) { color = "#74c0fc"; text = "متوسط"; }
    if (score >= 4) { color = "#4ade80"; text = "قوی"; }
    if (score >= 5) { color = "#51cf66"; text = "بسیار قوی"; }
    strengthBar.style.width = (score / 6) * 100 + "%";
    strengthBar.style.background = `linear-gradient(90deg, #ff6b6b, #ffa94d, #74c0fc, ${color})`;
    strengthText.textContent = text;
    strengthText.style.color = color;
    updateRequirements(p);
  }

  regPassword.addEventListener("focus", () => passwordRequirements.classList.add("show"));
  regPassword.addEventListener("blur", function () {
    if (!this.value) { passwordRequirements.classList.remove("show"); resetRequirements(); }
  });
  regPassword.addEventListener("input", function () {
    errorMsg.classList.remove("show");
    if (this.value) {
      updateStrength(this.value);
    } else {
      strengthBar.style.width = "0%";
      strengthText.textContent = "";
      resetRequirements();
    }
  });

  // ---- Submit ----
  async function handleRegister() {
    errorMsg.classList.remove("show");
    successMsg.classList.remove("show");

    const name = regName.value.trim();
    const email = regEmail.value.trim();
    const password = regPassword.value.trim();
    const confirmPassword = regConfirmPassword.value.trim();

    if (!name) return showError("❌ لطفاً نام خود را وارد کنید");
    if (!email) return showError("❌ لطفاً ایمیل خود را وارد کنید");
    if (!AUTH.isValidEmail(email)) return showError("❌ ایمیل معتبر نیست");
    if (!password) return showError("❌ لطفاً رمز عبور را وارد کنید");

    const pwdErrors = AUTH.validatePassword(password);
    if (pwdErrors.length) return showError(pwdErrors.map((e) => `• ${e}`).join("<br>"));

    if (!confirmPassword) return showError("❌ لطفاً تکرار رمز عبور را وارد کنید");
    if (password !== confirmPassword) {
      showError("❌ رمز عبور و تکرار آن یکسان نیستند");
      const box = regConfirmPassword.closest(".styled-input");
      box.style.borderColor = "rgba(255, 107, 107, 0.6)";
      setTimeout(() => (box.style.borderColor = ""), 600);
      return;
    }

    const captchaResponse = typeof hcaptcha !== "undefined" ? hcaptcha.getResponse() : "";
    if (!captchaResponse) return showError("❌ لطفاً کپچا را تأیید کنید");

    registerBtn.disabled = true;
    registerBtn.querySelector(".button-text").textContent = "در حال ساخت حساب...";

    try {
      const { data, error } = await AUTH.client.auth.signUp({
        email,
        password,
        options: {
          captchaToken: captchaResponse,
          data: { full_name: name, created_at: new Date().toISOString() },
        },
      });

      if (error) {
        showError(`❌ ${error.message}`);
        return;
      }

      if (data.user?.identities?.length === 0) {
        showSuccess("✅ حساب ساخته شد!<br>لطفاً ایمیل خود را بررسی و تأیید کنید.");
      } else {
        showSuccess("✅ حساب با موفقیت ساخته شد! 🎉<br>در حال انتقال به صفحه ورود...");
      }

      localStorage.setItem("user_email", email);
      localStorage.setItem("user_name", name);

      setTimeout(() => (window.location.href = "../Login/Login.html"), 2000);
    } catch (err) {
      showError("❌ خطای غیرمنتظره رخ داد");
    } finally {
      if (typeof hcaptcha !== "undefined") hcaptcha.reset();
      if (!successMsg.classList.contains("show")) {
        registerBtn.disabled = false;
        registerBtn.querySelector(".button-text").textContent = "Create Account";
      }
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleRegister();
  });

  AUTH.bindSocial(showError);
});
