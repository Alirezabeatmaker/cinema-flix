// ===== Login Page =====
document.addEventListener("DOMContentLoaded", () => {
  AUTH.initTheme();
  AUTH.setupFloatingLabels();
  AUTH.animateTitle(document.getElementById("hackTitle"), "LOGIN");

  const form = document.getElementById("authForm");
  const submitBtn = document.getElementById("submitBtn");
  const emailInput = form.querySelector('input[name="email"]');
  const passwordInput = document.getElementById("password");
  const errorMsg = document.getElementById("errorMsg");
  const successMsg = document.getElementById("successMsg");

  AUTH.setupPasswordToggle(document.getElementById("togglePassword"), passwordInput);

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
  function clearMessages() {
    errorMsg.classList.remove("show");
    successMsg.classList.remove("show");
  }

  AUTH.guardField(emailInput, "email", showError);
  AUTH.guardField(passwordInput, "password", showError);
  [emailInput, passwordInput].forEach((i) =>
    i.addEventListener("input", () => errorMsg.classList.remove("show"))
  );

  async function handleLogin() {
    clearMessages();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email) return showError("❌ لطفاً ایمیل خود را وارد کنید");
    if (!password) return showError("❌ لطفاً رمز عبور خود را وارد کنید");
    if (!AUTH.isValidEmail(email)) return showError("❌ ایمیل معتبر نیست");

    submitBtn.disabled = true;
    submitBtn.querySelector(".button-text").textContent = "در حال ورود...";

    try {
      const { data, error } = await AUTH.client.auth.signInWithPassword({ email, password });
      if (error) {
        showError(`❌ ${error.message}`);
        return;
      }
      showSuccess("✅ خوش آمدید! در حال انتقال...");
      localStorage.setItem("user_session", JSON.stringify(data.session));
      localStorage.setItem("user_id", data.user.id);
      localStorage.setItem("user_email", data.user.email);
      if (data.user.user_metadata?.full_name) {
        localStorage.setItem("user_name", data.user.user_metadata.full_name);
      }
      setTimeout(() => (window.location.href = AUTH.HOME), 1200);
    } catch (err) {
      showError("❌ خطای غیرمنتظره رخ داد");
    } finally {
      if (!successMsg.classList.contains("show")) {
        submitBtn.disabled = false;
        submitBtn.querySelector(".button-text").textContent = "Sign In";
      }
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleLogin();
  });

  AUTH.bindSocial(showError);
});
