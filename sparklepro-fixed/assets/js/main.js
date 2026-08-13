/* SparklePro - main.js : UI behaviour (ES6, no dependencies beyond CDN libs). */
(() => {
  "use strict";

  const onReady = (fn) => document.readyState !== "loading"
    ? fn() : document.addEventListener("DOMContentLoaded", fn);

  /* Preloader ------------------------------------------------ */
  window.addEventListener("load", () => {
    const pre = document.getElementById("preloader");
    if (pre) window.setTimeout(() => pre.classList.add("is-hidden"), 250);
  });

  onReady(() => {
    /* Animations --------------------------------------------- */
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.AOS) AOS.init({ duration: 700, once: true, offset: 60, disable: reduced });
    if (window.GLightbox) GLightbox({ selector: ".glightbox", touchNavigation: true, loop: true });
    if (window.PureCounter) new PureCounter();

    /* Sticky header ------------------------------------------ */
    const header = document.getElementById("siteHeader");
    const toTop = document.getElementById("backToTop");
    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle("is-stuck", y > 40);
      if (toTop) toTop.classList.toggle("is-visible", y > 480);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

    /* Swiper sliders ----------------------------------------- */
    if (window.Swiper) {
      const rtl = document.documentElement.dir === "rtl";
      if (document.querySelector(".testimonial-swiper")) {
        new Swiper(".testimonial-swiper", {
          slidesPerView: 1, spaceBetween: 24, loop: true, rtl,
          autoplay: reduced ? false : { delay: 6000, disableOnInteraction: false },
          pagination: { el: ".testimonial-swiper .swiper-pagination", clickable: true },
          navigation: { nextEl: ".testimonial-swiper .swiper-button-next", prevEl: ".testimonial-swiper .swiper-button-prev" },
          breakpoints: { 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }
        });
      }
      if (document.querySelector(".logo-swiper")) {
        new Swiper(".logo-swiper", {
          slidesPerView: 2, spaceBetween: 24, loop: true, rtl,
          autoplay: reduced ? false : { delay: 2600 },
          breakpoints: { 576: { slidesPerView: 3 }, 992: { slidesPerView: 5 } }
        });
      }
    }

    /* Choices.js selects ------------------------------------- */
    if (window.Choices) {
      document.querySelectorAll("[data-choices]").forEach((el) => {
        new Choices(el, { searchEnabled: el.dataset.choices === "search", itemSelectText: "", shouldSort: false });
      });
    }

    /* Isotope filtering + search ----------------------------- */
    const grid = document.querySelector("[data-isotope]");
    if (grid && window.Isotope) {
      const iso = new Isotope(grid, { itemSelector: ".iso-item", layoutMode: "fitRows", percentPosition: true });
      document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          iso.arrange({ filter: btn.dataset.filter });
        });
      });
      const search = document.querySelector("[data-iso-search]");
      if (search) {
        search.addEventListener("input", () => {
          const q = search.value.trim().toLowerCase();
          iso.arrange({ filter: (item) => !q || item.textContent.toLowerCase().includes(q) });
        });
      }
    }

    /* Simple card search (blog / tables) --------------------- */
    document.querySelectorAll("[data-search-target]").forEach((input) => {
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        document.querySelectorAll(input.dataset.searchTarget).forEach((row) => {
          row.style.display = !q || row.textContent.toLowerCase().includes(q) ? "" : "none";
        });
      });
    });

    /* Pricing billing toggle --------------------------------- */
    const billing = document.getElementById("billingSwitch");
    if (billing) {
      billing.addEventListener("change", () => {
        const yearly = billing.checked;
        document.querySelectorAll("[data-monthly]").forEach((el) => {
          el.textContent = yearly ? el.dataset.yearly : el.dataset.monthly;
        });
        document.querySelectorAll("[data-period]").forEach((el) => {
          el.textContent = yearly ? "/year" : "/visit";
        });
      });
    }

    /* Booking estimator -------------------------------------- */
    const bookingForm = document.getElementById("bookingForm");
    if (bookingForm) {
      const fmt = (n) => "$" + n.toFixed(2);
      const recalc = () => {
        const base = Number(bookingForm.querySelector("#bookingService")?.selectedOptions[0]?.dataset.price || 0);
        const rooms = Number(bookingForm.querySelector("#bookingRooms")?.value || 1);
        const roomFee = Math.max(0, rooms - 1) * 18;
        let addons = 0;
        bookingForm.querySelectorAll("[data-addon]:checked").forEach((a) => { addons += Number(a.dataset.addon); });
        const coupon = bookingForm.querySelector("#couponCode")?.value.trim().toUpperCase() === "SPARKLE10";
        const subtotal = base + roomFee + addons;
        const discount = coupon ? subtotal * 0.1 : 0;
        const tax = (subtotal - discount) * 0.08;
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = fmt(val); };
        set("sumBase", base); set("sumRooms", roomFee); set("sumAddons", addons);
        set("sumDiscount", -discount); set("sumTax", tax); set("sumTotal", subtotal - discount + tax);
        const note = document.getElementById("couponNote");
        if (note) note.textContent = coupon ? "SPARKLE10 applied - 10% off." : "";
      };
      bookingForm.addEventListener("input", recalc);
      bookingForm.addEventListener("change", recalc);
      recalc();
    }

    /* Form validation + demo submit state -------------------- */
    document.querySelectorAll(".needs-validation").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopPropagation();
        form.classList.add("was-validated");
        if (!form.checkValidity()) {
          form.querySelector(":invalid")?.focus();
          return;
        }
        const btn = form.querySelector('[type="submit"]');
        const alertBox = form.querySelector("[data-form-alert]");
        if (btn) {
          const label = btn.innerHTML;
          btn.classList.add("is-loading");
          btn.disabled = true;
          window.setTimeout(() => {
            btn.classList.remove("is-loading");
            btn.disabled = false;
            btn.innerHTML = label;
            form.classList.remove("was-validated");
            form.reset();
            if (alertBox) {
              // alert disabled until real auth
            // alertBox.hidden = false;
              alertBox.focus?.();
            }
          }, 1200);
        }
      });
    });

    /* Dashboard sidebar toggle ------------------------------- */
    const sidebar = document.querySelector(".dash-sidebar");
    const sbToggle = document.querySelector("[data-sidebar-toggle]");
    if (sidebar && sbToggle) {
      let backdrop = null;
      const close = () => {
        sidebar.classList.remove("is-open");
        sbToggle.setAttribute("aria-expanded", "false");
        backdrop?.remove();
        backdrop = null;
      };
      sbToggle.addEventListener("click", () => {
        const open = sidebar.classList.toggle("is-open");
        sbToggle.setAttribute("aria-expanded", String(open));
        if (open) {
          backdrop = document.createElement("div");
          backdrop.className = "dash-backdrop";
          backdrop.addEventListener("click", close);
          document.body.appendChild(backdrop);
        } else { close(); }
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    }

    /* Service details deep link ------------------------------ */
    const svcTitle = document.querySelector("[data-service-title]");
    if (svcTitle) {
      const slug = new URLSearchParams(window.location.search).get("service");
      if (slug) {
        const source = document.querySelector(`[data-service-name="${slug}"]`);
        if (source) {
          document.querySelectorAll("[data-service-title]").forEach((n) => { n.textContent = source.dataset.serviceLabel; });
        }
      }
    }

    /* Countdown ---------------------------------------------- */
    const cd = document.getElementById("countdown");
    if (cd) {
      const target = new Date(cd.dataset.target).getTime();
      const tick = () => {
        const diff = Math.max(0, target - Date.now());
        const d = Math.floor(diff / 86400000);
        const h = Math.floor(diff / 3600000) % 24;
        const m = Math.floor(diff / 60000) % 60;
        const s = Math.floor(diff / 1000) % 60;
        cd.querySelector("[data-d]").textContent = String(d).padStart(2, "0");
        cd.querySelector("[data-h]").textContent = String(h).padStart(2, "0");
        cd.querySelector("[data-m]").textContent = String(m).padStart(2, "0");
        cd.querySelector("[data-s]").textContent = String(s).padStart(2, "0");
      };
      tick();
      window.setInterval(tick, 1000);
    }
  });
})();
