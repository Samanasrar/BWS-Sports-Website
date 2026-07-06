/* ═══════════════════════════════════════════════
   BWS SPORTS — ACCOUNT PAGE LOGIC
   Sign in / register tabs, client-side validation,
   simulated authentication (no live backend — local only,
   per project brief).
═══════════════════════════════════════════════ */

document.addEventListener("DOMContentLoaded", function () {

  const tabs = document.querySelectorAll(".account-tab");
  const forms = document.querySelectorAll(".account-form");

  function switchTab(target) {
    tabs.forEach(t => t.classList.toggle("active", t.dataset.tab === target));
    forms.forEach(f => f.classList.toggle("active", f.id === target + "Form"));
    document.title = (target === "register" ? "Create Account" : "Sign In") + " | BWS Sports";
  }

  tabs.forEach(tab => tab.addEventListener("click", () => switchTab(tab.dataset.tab)));
  document.querySelectorAll("[data-switch]").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchTab(link.dataset.switch);
    });
  });

  if (window.location.hash === "#register") switchTab("register");

  /* ───────────────────────── PASSWORD VISIBILITY ───────────────────────── */
  document.querySelectorAll(".toggle-pass").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector("i");
      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      icon.className = "ti " + (isHidden ? "ti-eye-off" : "ti-eye");
    });
  });

  /* ───────────────────────── PASSWORD STRENGTH ───────────────────────── */
  const regPassword = document.getElementById("regPassword");
  const strengthBar = document.getElementById("strengthBar");
  const strengthLabel = document.getElementById("strengthLabel");

  if (regPassword) {
    regPassword.addEventListener("input", () => {
      const val = regPassword.value;
      let score = 0;
      if (val.length >= 6) score++;
      if (val.length >= 10) score++;
      if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const levels = [
        { width: "0%", color: "transparent", label: "Use 6+ characters" },
        { width: "25%", color: "#ef4444", label: "Weak" },
        { width: "55%", color: "#f59e0b", label: "Fair" },
        { width: "80%", color: "#22c55e", label: "Good" },
        { width: "100%", color: "#16a34a", label: "Strong" },
      ];
      const level = levels[Math.min(score, 4)];
      strengthBar.style.width = level.width;
      strengthBar.style.background = level.color;
      strengthLabel.textContent = val ? level.label : "Use 6+ characters";
    });
  }

  /* ───────────────────────── VALIDATION HELPERS ───────────────────────── */
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function showError(input) {
    input.classList.add("error");
    const msg = input.closest(".form-group")?.querySelector(".form-error-msg");
    if (msg) msg.classList.add("show");
  }

  function clearError(input) {
    input.classList.remove("error");
    const msg = input.closest(".form-group")?.querySelector(".form-error-msg");
    if (msg) msg.classList.remove("show");
  }

  document.querySelectorAll(".form-input").forEach(input => {
    input.addEventListener("input", () => clearError(input));
  });

  /* ───────────────────────── LOGIN ───────────────────────── */
  const loginForm = document.getElementById("loginForm");
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail");
    const password = document.getElementById("loginPassword");
    let valid = true;

    if (!isValidEmail(email.value)) { showError(email); valid = false; }
    if (password.value.length < 6) { showError(password); valid = false; }
    if (!valid) return;

    const submitBtn = loginForm.querySelector(".btn-form-submit");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="ti ti-loader-2"></i> Signing in…`;

    setTimeout(() => {
      localStorage.setItem("bwsUser", JSON.stringify({ email: email.value, name: email.value.split("@")[0] }));
      showToast(`Welcome back! Signed in as ${email.value}`, "success");
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="ti ti-login-2"></i> Sign In`;
      setTimeout(() => { window.location.href = "index.html"; }, 900);
    }, 700);
  });

  /* ───────────────────────── REGISTER ───────────────────────── */
  const registerForm = document.getElementById("registerForm");
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("regEmail");
    const password = document.getElementById("regPassword");
    const firstName = document.getElementById("regFirstName");
    let valid = true;

    if (!isValidEmail(email.value)) { showError(email); valid = false; }
    if (password.value.length < 6) { showError(password); valid = false; }
    if (!valid) return;

    const submitBtn = registerForm.querySelector(".btn-form-submit");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="ti ti-loader-2"></i> Creating account…`;

    setTimeout(() => {
      localStorage.setItem("bwsUser", JSON.stringify({ email: email.value, name: firstName.value }));
      showToast(`Account created — welcome to BWS Sports, ${firstName.value}! 🎉`, "success");
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="ti ti-user-plus"></i> Create Account`;
      setTimeout(() => { window.location.href = "index.html"; }, 900);
    }, 700);
  });

});
