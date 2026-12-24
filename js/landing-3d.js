/* ==========================================================================
   CareerCompass AI — Landing Page 3D Environment, Tilt & Scroll Reveal
   Lightweight progressive enhancement. Respects prefers-reduced-motion
   and touch devices so mobile performance stays silky smooth.
   ========================================================================== */

(function () {
  "use strict";

  function initLanding3D() {
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    var landingShell = document.getElementById("landing-shell");
    var heroSection = document.getElementById("hero-section");

    /* 1. Scroll-triggered reveal animations */
    var revealItems = document.querySelectorAll("[data-reveal]");
    if (revealItems.length > 0) {
      if (reducedMotion || !("IntersectionObserver" in window)) {
        revealItems.forEach(function (el) {
          el.classList.add("is-visible");
        });
      } else {
        var observer = new IntersectionObserver(
          function (entries, obs) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
        );
        revealItems.forEach(function (el) {
          observer.observe(el);
        });
      }
    }

    if (reducedMotion || !isFinePointer) return;

    /* 2. Subtle hero background parallax */
    if (heroSection) {
      var targetX = 0;
      var targetY = 0;
      var curX = 0;
      var curY = 0;
      var heroRaf = null;

      function tickHero() {
        heroRaf = null;
        curX += (targetX - curX) * 0.1;
        curY += (targetY - curY) * 0.1;
        heroSection.style.setProperty("--hero-px", curX.toFixed(2) + "px");
        heroSection.style.setProperty("--hero-py", curY.toFixed(2) + "px");
        if (Math.abs(targetX - curX) + Math.abs(targetY - curY) > 0.05) {
          heroRaf = window.requestAnimationFrame(tickHero);
        }
      }

      document.addEventListener(
        "pointermove",
        function (e) {
          if (landingShell && landingShell.hidden) return;
          var w = Math.max(window.innerWidth, 1);
          var h = Math.max(window.innerHeight, 1);
          targetX = ((e.clientX / w) - 0.5) * 24;
          targetY = ((e.clientY / h) - 0.5) * 18;
          if (heroRaf === null) heroRaf = window.requestAnimationFrame(tickHero);
        },
        { passive: true }
      );
    }

    /* 3. Professional subtle 3D hover tilt on cards */
    var tiltCards = document.querySelectorAll("[data-tilt]");
    tiltCards.forEach(function (card) {
      var cardRaf = null;
      var nextRx = 0;
      var nextRy = 0;
      var glareX = 50;
      var glareY = 50;

      function applyTilt() {
        cardRaf = null;
        card.style.setProperty("--tilt-rx", nextRx.toFixed(2) + "deg");
        card.style.setProperty("--tilt-ry", nextRy.toFixed(2) + "deg");
        card.style.setProperty("--glare-x", glareX.toFixed(1) + "%");
        card.style.setProperty("--glare-y", glareY.toFixed(1) + "%");
      }

      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        nextRy = (px - 0.5) * 7.5; // max ±3.75 deg horizontal
        nextRx = (0.5 - py) * 7.5; // max ±3.75 deg vertical
        glareX = px * 100;
        glareY = py * 100;
        card.classList.add("is-tilting");
        if (cardRaf === null) cardRaf = window.requestAnimationFrame(applyTilt);
      });

      card.addEventListener("pointerleave", function () {
        nextRx = 0;
        nextRy = 0;
        glareX = 50;
        glareY = 50;
        card.classList.remove("is-tilting");
        if (cardRaf === null) cardRaf = window.requestAnimationFrame(applyTilt);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLanding3D);
  } else {
    initLanding3D();
  }
})();
