/* ==========================================================================
   Main JS — Abenteuer Visas USA
   Manejo de navegación, modal, WhatsApp, carrusel, reseñas.
   Todo en un IIFE estricto, sin dependencias externas.
   ========================================================================== */

(function () {
  "use strict";

  // ---------- Config ----------
  var WA_PHONE = "5218182876888";
  var WA_BASE = "https://wa.me/" + WA_PHONE;
  var WA_SIGN = "Vengo desde abenteuervisa.com";

  // ---------- Helpers ----------
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function byId(id) { return document.getElementById(id); }
  function safeStr(v) { return (typeof v === "string" ? v.trim() : ""); }
  function getVal(el) {
    if (!el) return "";
    return safeStr(el.value || "");
  }

  function buildWAUrl(opts) {
    opts = opts || {};
    var parts = [];
    parts.push(safeStr(opts.intro) || "Hola, quiero asesoría para un trámite.");
    if (opts.nombre)  parts.push("Nombre: " + opts.nombre);
    if (opts.tramite) parts.push("Trámite: " + opts.tramite);
    if (opts.ciudad)  parts.push("Ubicación: " + opts.ciudad);
    if (opts.detalle) parts.push("Detalles: " + opts.detalle);
    parts.push(WA_SIGN);
    return WA_BASE + "?text=" + encodeURIComponent(parts.join("\n"));
  }

  function openWA(opts) {
    window.open(buildWAUrl(opts), "_blank", "noopener");
  }

  // ==========================================================================
  // 1. Header: sombra al hacer scroll
  // ==========================================================================
  function initHeaderScroll() {
    var header = $(".site-header");
    if (!header) return;

    var scrolled = false;
    var update = function () {
      var isScrolled = window.scrollY > 8;
      if (isScrolled !== scrolled) {
        scrolled = isScrolled;
        header.classList.toggle("is-scrolled", isScrolled);
      }
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // ==========================================================================
  // 2. Mobile navigation toggle
  // ==========================================================================
  function initNav() {
    var toggle = byId("navToggle");
    var nav = byId("mainNav");
    if (!toggle || !nav) return;

    var closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    };

    var openNav = function () {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("nav-open");
    };

    toggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) closeNav();
      else openNav();
    });

    // Cerrar al hacer click en un link (móvil)
    $$(".nav__link", nav).forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 960) closeNav();
      });
    });

    // Cerrar con ESC
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) closeNav();
    });

    // Cerrar al pasar a desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeNav();
    });

    // Cerrar al hacer click fuera
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeNav();
    });
  }

  // ==========================================================================
  // 3. WhatsApp data-buttons: cualquier botón con [data-wa]
  // ==========================================================================
  function initWAButtons() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-wa]");
      if (!btn) return;
      e.preventDefault();

      openWA({
        tramite: btn.getAttribute("data-tramite") || "",
        ciudad:  btn.getAttribute("data-ciudad")  || "",
        detalle: btn.getAttribute("data-detalle") || ""
      });
    });
  }

  // ==========================================================================
  // 4. Modal asistente
  // ==========================================================================
  function initAssistant() {
    var trigger = byId("assistantBtn");
    var modal = byId("assistantModal");
    if (!modal) return;

    var closeBtn = byId("closeAssistant");
    var form = byId("assistantForm");
    var lastFocus = null;

    var open = function () {
      lastFocus = document.activeElement;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      var first = modal.querySelector("input, select, textarea, button");
      if (first) first.focus();
    };

    var close = function () {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    if (trigger) trigger.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) close();
    });

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        openWA({
          nombre:  getVal(byId("a_nombre")),
          tramite: getVal(byId("a_tramite")),
          ciudad:  getVal(byId("a_ciudad")),
          detalle: getVal(byId("a_detalle"))
        });
      });
    }
  }

  // ==========================================================================
  // 5. Contact form (demo frontend - abre WhatsApp)
  // ==========================================================================
  function initContactForm() {
    var form = byId("contactForm");
    if (!form) return;

    var success = byId("contactSuccess");

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var nombre = getVal(form.querySelector("[name=nombre]"));
      var email = getVal(form.querySelector("[name=email]"));
      var whatsapp = getVal(form.querySelector("[name=whatsapp]"));
      var tramite = getVal(form.querySelector("[name=tramite]"));
      var mensaje = getVal(form.querySelector("[name=mensaje]"));

      // Validación básica
      if (!nombre || !email || !mensaje) {
        form.querySelectorAll("[required]").forEach(function (el) {
          if (!safeStr(el.value)) {
            el.classList.add("has-error");
            el.addEventListener("input", function once() {
              el.classList.remove("has-error");
              el.removeEventListener("input", once);
            });
          }
        });
        return;
      }

      var detalle = [];
      if (email)    detalle.push("Correo: " + email);
      if (whatsapp) detalle.push("WhatsApp: " + whatsapp);
      if (mensaje)  detalle.push("Mensaje: " + mensaje);

      openWA({
        intro: "Hola, envío una solicitud de contacto.",
        nombre: nombre,
        tramite: tramite || "Información general",
        detalle: detalle.join(" | ")
      });

      if (success) {
        success.classList.add("is-visible");
        form.reset();
        setTimeout(function () { success.classList.remove("is-visible"); }, 6000);
      }
    });
  }

  // ==========================================================================
  // 6. Servicios carousel
  // ==========================================================================
  function initServicesCarousel() {
    var root = byId("svcCarousel");
    if (!root) return;

    var data = [
      {
        tag: "CAS",
        title: "Agenda de citas CAS",
        desc: "Orientación, checklist y revisión para avanzar sin errores.",
        bullets: ["Checklist por perfil", "Revisión antes de agendar", "Seguimiento por WhatsApp"],
        linkText: "Ver detalles",
        linkHref: "tramites/tramite-cita-cas.html",
        waTramite: "Agenda de citas CAS",
        img: "../assets/img/services/cas.jpeg"
      },
      {
        tag: "Consular",
        title: "Agenda de citas Consular",
        desc: "Guía por tipo de caso y requisitos generales para avanzar con orden.",
        bullets: ["Ruta por caso", "Requisitos generales", "Acompañamiento remoto"],
        linkText: "Ver detalles",
        linkHref: "tramites/tramite-cita-consular.html",
        waTramite: "Agenda de citas Consular",
        img: "../assets/img/services/consular.jpeg"
      },
      {
        tag: "DS-160",
        title: "DS-160 (llenado y revisión)",
        desc: "Consistencia total: datos, historial, soportes y correcciones.",
        bullets: ["Llenado o revisión completa", "Correcciones y consistencia", "Checklist de soportes"],
        linkText: "Ver DS-160",
        linkHref: "tramites/tramite-ds160.html",
        waTramite: "DS-160 (llenado/revisión)",
        img: "../assets/img/services/ds160.png"
      },
      {
        tag: "B1/B2",
        title: "Visa de turista (B1/B2)",
        desc: "Preparación y checklist para entrevista con seguimiento remoto.",
        bullets: ["Checklist por perfil", "Preparación de entrevista", "Revisión previa de datos"],
        linkText: "Ver B1/B2",
        linkHref: "tramites/tramite-visa-turista.html",
        waTramite: "Visa turista (B1/B2)",
        img: "../assets/img/services/visa-turista.jpeg"
      },
      {
        tag: "Renovación",
        title: "Renovación de visa",
        desc: "Evaluación de elegibilidad y pasos recomendados según tu caso.",
        bullets: ["Evaluación rápida", "Checklist y pasos", "Acompañamiento remoto"],
        linkText: "Ver renovación",
        linkHref: "tramites/tramite-renovacion.html",
        waTramite: "Renovación de visa",
        img: "../assets/img/services/renovacion.png"
      },
      {
        tag: "TN",
        title: "Visa TN",
        desc: "Guía informativa y checklist general según profesión y caso.",
        bullets: ["Checklist general TN", "Ruta por caso y profesión", "Revisión previa"],
        linkText: "Ver TN",
        linkHref: "tramites/tramite-tn.html",
        waTramite: "Visa TN",
        img: "../assets/img/services/tn.jpg"
      }
    ];

    var imgEl = $(".carousel__media-img", root);
    var bgEl = $(".carousel__media-bg", root);
    var tagEl = $(".carousel__tag", root);
    var titleEl = $(".carousel__title", root);
    var descEl = $(".carousel__desc", root);
    var listEl = $(".carousel__list", root);
    var linkEl = $(".carousel__cta-link", root);
    var waEl = $(".carousel__cta-wa", root);
    var dotsEl = $(".dots", root);
    var chipsEl = $(".chips", root);
    var prevBtn = $(".arrow-btn--prev", root);
    var nextBtn = $(".arrow-btn--next", root);

    if (!imgEl || !tagEl || !titleEl || !descEl || !listEl || !linkEl) return;

    var idx = 0;
    var timer = null;
    var isPaused = false;
    var AUTO_MS = 6500;

    function render(i) {
      if (i < 0) i = data.length - 1;
      if (i >= data.length) i = 0;
      idx = i;

      var s = data[idx];
      tagEl.textContent = s.tag;
      titleEl.textContent = s.title;
      descEl.textContent = s.desc;

      // bullets
      listEl.innerHTML = "";
      s.bullets.forEach(function (b) {
        var li = document.createElement("li");
        li.textContent = b;
        listEl.appendChild(li);
      });

      // link
      linkEl.setAttribute("href", s.linkHref);
      linkEl.textContent = s.linkText;

      // WA button
      if (waEl) {
        waEl.setAttribute("data-tramite", s.waTramite);
        waEl.setAttribute("data-ciudad", "México");
      }

      // media
      imgEl.src = s.img;
      imgEl.alt = s.title;
      if (bgEl) bgEl.style.backgroundImage = 'url("' + s.img + '")';

      imgEl.onerror = function () {
        imgEl.onerror = null;
        imgEl.src = "../assets/img/hero/hero.png";
      };

      updateActive();
    }

    function updateActive() {
      $$("button", dotsEl).forEach(function (b, i) {
        b.setAttribute("aria-current", i === idx ? "true" : "false");
      });
      $$("button", chipsEl).forEach(function (b, i) {
        b.setAttribute("aria-pressed", i === idx ? "true" : "false");
      });
    }

    function buildDots() {
      if (!dotsEl) return;
      dotsEl.innerHTML = "";
      data.forEach(function (_, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ir a trámite " + (i + 1));
        b.addEventListener("click", function () { render(i); restart(); });
        dotsEl.appendChild(b);
      });
    }

    function buildChips() {
      if (!chipsEl) return;
      chipsEl.innerHTML = "";
      data.forEach(function (s, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = s.tag;
        b.addEventListener("click", function () { render(i); restart(); });
        chipsEl.appendChild(b);
      });
    }

    function next() { render(idx + 1); }
    function prev() { render(idx - 1); }

    function start() {
      stop();
      timer = setInterval(function () {
        if (!isPaused) next();
      }, AUTO_MS);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { start(); }

    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); restart(); });

    root.addEventListener("mouseenter", function () { isPaused = true; });
    root.addEventListener("mouseleave", function () { isPaused = false; });
    root.addEventListener("focusin", function () { isPaused = true; });
    root.addEventListener("focusout", function () { isPaused = false; });

    // Swipe
    var startX = null;
    root.addEventListener("touchstart", function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    root.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var endX = e.changedTouches[0].clientX;
      var dx = endX - startX;
      startX = null;
      if (Math.abs(dx) < 45) return;
      if (dx < 0) next(); else prev();
      restart();
    });

    // Build
    buildDots();
    buildChips();
    render(0);

    // Respetar reduced motion
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      start();
    }
  }

  // ==========================================================================
  // 7. Reviews carousel (Google-style)
  // ==========================================================================
  function initReviews() {
    var stage = byId("reviewsStage");
    var dataEl = byId("reviewsData");
    if (!stage || !dataEl) return;

    var reviews = [];
    try { reviews = JSON.parse(dataEl.textContent || "[]") || []; }
    catch (err) { reviews = []; }
    if (!reviews.length) return;

    var countEl = byId("reviewsCount");
    var prevBtn = byId("reviewsPrev");
    var nextBtn = byId("reviewsNext");

    if (countEl) countEl.textContent = reviews.length + " reseñas";

    var idx = 0;
    var timer = null;
    var isPaused = false;
    var AUTO_MS = 5500;

    function clamp(i) {
      var n = reviews.length;
      return (i % n + n) % n;
    }

    function starsStr(n) {
      var v = Math.max(1, Math.min(5, Math.round(Number(n) || 5)));
      return "★★★★★".slice(0, v) + "☆☆☆☆☆".slice(0, 5 - v);
    }

    function formatDate(iso) {
      if (!iso) return "";
      var d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      try {
        return d.toLocaleDateString("es-MX", { year: "numeric", month: "short", day: "2-digit" });
      } catch (e) { return iso; }
    }

    function buildCard(item, pos) {
      var card = document.createElement("article");
      card.className = "review-card";
      card.setAttribute("data-pos", pos);

      var head = document.createElement("div");
      head.className = "review-card__head";

      var avatar = document.createElement("div");
      avatar.className = "review-card__avatar";
      avatar.textContent = safeStr(item.avatar) || "AV";

      var info = document.createElement("div");
      var name = document.createElement("div");
      name.className = "review-card__name";
      name.textContent = safeStr(item.name) || "Reseña";

      var meta = document.createElement("div");
      meta.className = "review-card__meta";

      var dateStr = formatDate(item.date);
      if (dateStr) meta.appendChild(document.createTextNode(dateStr));
      if (item.tag) {
        if (dateStr) meta.appendChild(document.createTextNode(" · "));
        meta.appendChild(document.createTextNode(item.tag));
      }

      var src = document.createElement("span");
      src.className = "review-card__source";
      var dot = document.createElement("span");
      dot.className = "review-card__source-dot";
      src.appendChild(dot);
      src.appendChild(document.createTextNode("Google"));
      meta.appendChild(document.createTextNode(" "));
      meta.appendChild(src);

      info.appendChild(name);
      info.appendChild(meta);

      head.appendChild(avatar);
      head.appendChild(info);

      var stars = document.createElement("div");
      stars.className = "review-card__stars";
      stars.textContent = starsStr(item.stars);

      var text = document.createElement("div");
      text.className = "review-card__text";
      text.textContent = safeStr(item.text);

      var more = document.createElement("button");
      more.type = "button";
      more.className = "review-card__more";
      more.textContent = "Ver más";
      more.addEventListener("click", function (e) {
        e.stopPropagation();
        var isOpen = card.classList.toggle("is-expanded");
        more.textContent = isOpen ? "Ver menos" : "Ver más";
      });

      if (pos !== "active") more.style.display = "none";

      card.appendChild(head);
      card.appendChild(stars);
      card.appendChild(text);
      card.appendChild(more);

      return card;
    }

    function render() {
      stage.innerHTML = "";
      var prev = clamp(idx - 1);
      var next = clamp(idx + 1);

      stage.appendChild(buildCard(reviews[prev], "prev"));
      stage.appendChild(buildCard(reviews[idx], "active"));
      stage.appendChild(buildCard(reviews[next], "next"));
    }

    function go(step) {
      idx = clamp(idx + step);
      render();
    }

    function start() {
      stop();
      timer = setInterval(function () {
        if (!isPaused) go(1);
      }, AUTO_MS);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(1); });

    stage.addEventListener("mouseenter", function () { isPaused = true; });
    stage.addEventListener("mouseleave", function () { isPaused = false; });
    stage.addEventListener("focusin", function () { isPaused = true; });
    stage.addEventListener("focusout", function () { isPaused = false; });

    document.addEventListener("visibilitychange", function () {
      isPaused = document.hidden;
    });

    render();
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      start();
    }
  }

  // ==========================================================================
  // 8. Año actual en footer
  // ==========================================================================
  function initYear() {
    var el = byId("currentYear");
    if (el) el.textContent = new Date().getFullYear();
  }

  // ==========================================================================
  // Init (cuando el DOM esté listo)
  // ==========================================================================
  function init() {
    initHeaderScroll();
    initNav();
    initWAButtons();
    initAssistant();
    initContactForm();
    initServicesCarousel();
    initReviews();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
