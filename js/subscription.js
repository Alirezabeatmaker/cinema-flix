// =====================
// 💳 SUBSCRIPTION (client-side demo state)
// =====================
// نکته: این یک نمونه‌ی سمت‌کلاینت است و درگاه پرداخت واقعی ندارد.
// وضعیت اشتراک در localStorage نگهداری می‌شود.

const Subscription = (() => {
  const KEY = "subscription";

  const PLANS = {
    monthly: { id: "monthly", name: "ماهانه", price: "۹۹٬۰۰۰", days: 30 },
    quarterly: { id: "quarterly", name: "سه‌ماهه", price: "۲۴۹٬۰۰۰", days: 90 },
    yearly: { id: "yearly", name: "سالانه", price: "۷۹۹٬۰۰۰", days: 365 },
  };

  function get() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch (_) {
      return null;
    }
  }

  function isActive() {
    const s = get();
    return Boolean(s && s.expiresAt && Date.now() < s.expiresAt);
  }

  function activate(planId) {
    const plan = PLANS[planId];
    if (!plan) return null;
    const now = Date.now();
    const sub = {
      plan: plan.id,
      planName: plan.name,
      startedAt: now,
      expiresAt: now + plan.days * 24 * 60 * 60 * 1000,
    };
    localStorage.setItem(KEY, JSON.stringify(sub));
    return sub;
  }

  function cancel() {
    localStorage.removeItem(KEY);
  }

  function expiryDate() {
    const s = get();
    if (!s || !s.expiresAt) return null;
    return new Date(s.expiresAt).toLocaleDateString("fa-IR");
  }

  return { PLANS, get, isActive, activate, cancel, expiryDate };
})();

window.Subscription = Subscription;
