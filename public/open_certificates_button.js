// ربط زر "إصدار الشهادات" في صفحة الورشة لفتح قالب الشهادات (certificates.html)
document.addEventListener("DOMContentLoaded", () => {
  const certBtn =
    document.getElementById("openCertificatesBtn") ||
    Array.from(document.querySelectorAll("button, a")).find((el) =>
      el.textContent && el.textContent.includes("إصدار الشهادات")
    );

  if (!certBtn) return;

  certBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();

    const currentParams = new URLSearchParams(window.location.search);
    const code = currentParams.get("code") || "";

    // جمع بيانات الورشة المتاحة إن وُجدت لتمريرها إلى صفحة الشهادات
    const params = new URLSearchParams();
    if (code) params.set("code", code);

    const workshopTitleEl =
      document.getElementById("workshopTitle") ||
      document.querySelector("[data-workshop-title]");
    if (workshopTitleEl && workshopTitleEl.textContent.trim()) {
      params.set("event", workshopTitleEl.textContent.trim());
    }

    const queryString = params.toString();
    const targetUrl = queryString ? `certificates.html?${queryString}` : "certificates.html";

    window.location.href = targetUrl;
  });
});
