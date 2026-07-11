// ===== Reset Password Page =====
document.addEventListener("DOMContentLoaded", () => {
  AUTH.initTheme();
  AUTH.setupFloatingLabels();
  AUTH.animateTitle(document.getElementById("hackTitle"), "RESET");

  const resetBtn = document.getElementById("resetBtn");
  const resetEmail = document.getElementById("resetEmail");
  const errorMsg = document.getElementById("resetErrorMsg");
  const successMsg = document.getElementById("resetSuccessMsg");

  function showError(message) {
    successMsg.classList.remove("show");
    errorMsg.innerHTML = message;
    errorMsg.classList.remove("show");
    void errorMsg.offsetWidth;
    errorMsg.classList.add("show");
  }
  function showSuccess(message) {
    errorMsg.classList.remove("show");
    successMsg.innerHTML = message;
    successMsg.classList.add("show");
  }

  AUTH.guardField(resetEmail, "email", showError);
  resetEmail.addEventListener("input", () => errorMsg.classList.remove("show"));

  async function handleReset() {
    errorMsg.classList.remove("show");
    successMsg.classList.remove("show");

    const email = resetEmail.value.trim();
    if (!email) return showError("❌ لطفاً ایمیل خود را وارد کنید");
    if (!AUTH.isValidEmail(email)) return showError("❌ ایمیل معتبر نیست");

    const captchaResponse = typeof hcaptcha !== "undefined" ? hcaptcha.getResponse() : "";
    if (!captchaResponse) return showError("❌ لطفاً کپچا را تأیید کنید");

    resetBtn.disabled = true;
    resetBtn.querySelector(".button-text").textContent = "در حال ارسال...";

    try {
      const { error } = await AUTH.client.auth.resetPasswordForEmail(email, {
        captchaToken: captchaResponse,
        redirectTo: window.location.origin + "/auth/change-password.html",
      });
      if (error) {
        showError(`❌ ${error.message}`);
        return;
      }
      showSuccess("✅ لینک بازیابی رمز عبور ارسال شد!<br>لطفاً ایمیل خود را بررسی کنید.");
      resetEmail.value = "";
    } catch (err) {
      showError("❌ خطای غیرمنتظره رخ داد");
    } finally {
      if (typeof hcaptcha !== "undefined") hcaptcha.reset();
      resetBtn.disabled = false;
      resetBtn.querySelector(".button-text").textContent = "Send Reset Link";
    }
  }

  resetBtn.addEventListener("click", (e) => {
    e.preventDefault();
    handleReset();
  });
});
