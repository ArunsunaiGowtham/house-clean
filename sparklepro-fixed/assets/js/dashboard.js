/* SparklePro - dashboard.js : demo data behaviour for admin + customer panels. */
(() => {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    /* Animate bar charts into place */
    const bars = document.querySelectorAll(".bar-chart span[data-value]");
    if (bars.length) {
      const max = Math.max(...[...bars].map((b) => Number(b.dataset.value)));
      const reveal = () => bars.forEach((bar, i) => {
        window.setTimeout(() => { bar.style.height = (Number(bar.dataset.value) / max) * 100 + "%"; }, i * 60);
      });
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries, obs) => {
          entries.forEach((e) => { if (e.isIntersecting) { reveal(); obs.disconnect(); } });
        }, { threshold: .3 });
        io.observe(bars[0].parentElement);
      } else { reveal(); }
    }

    /* Table row filtering by status pill */
    document.querySelectorAll("[data-status-filter]").forEach((select) => {
      select.addEventListener("change", () => {
        const val = select.value;
        document.querySelectorAll(select.dataset.statusFilter).forEach((row) => {
          row.style.display = val === "all" || row.dataset.status === val ? "" : "none";
        });
      });
    });

    /* Select-all checkbox in data tables */
    document.querySelectorAll("[data-check-all]").forEach((master) => {
      master.addEventListener("change", () => {
        document.querySelectorAll(master.dataset.checkAll).forEach((cb) => { cb.checked = master.checked; });
      });
    });
  });
})();
