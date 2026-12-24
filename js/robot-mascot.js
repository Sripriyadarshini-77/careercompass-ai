/* ==========================================================================
   CareerCompass AI — Reusable Interactive 3D Robot Mascot Controller
   Uses CSS custom properties + requestAnimationFrame + elliptical clamping.
   Includes cursor proximity expressions, layered parallax & natural blink.
   Respects prefers-reduced-motion and pauses when landing page is hidden.
   ========================================================================== */

(function (global) {
  "use strict";

  const DEFAULT_CONFIG = {
    maxPupilX: 7.5,
    maxPupilY: 8.2,
    maxHeadShiftX: 6.2,
    maxHeadShiftY: 4.5,
    maxHeadTiltDeg: 6.8,
    maxParallaxX: 12,
    maxParallaxY: 10,
    proximityRadius: 300,
    lerp: 0.14
  };

  function clampEllipse(dx, dy, rx, ry) {
    if (rx <= 0 || ry <= 0) return { x: 0, y: 0 };
    var nx = dx / rx;
    var ny = dy / ry;
    var mag = Math.hypot(nx, ny);
    if (mag > 1) {
      return { x: (nx / mag) * rx, y: (ny / mag) * ry };
    }
    return { x: dx, y: dy };
  }

  function createController(stageEl, options) {
    var cfg = Object.assign({}, DEFAULT_CONFIG, options || {});
    var svg = stageEl ? stageEl.querySelector("#robot-mascot-svg") : null;
    var smilePath = stageEl ? stageEl.querySelector("#robot-smile-path") : null;
    var blushLeft = stageEl ? stageEl.querySelector("#robot-blush-left") : null;
    var blushRight = stageEl ? stageEl.querySelector("#robot-blush-right") : null;
    var landingShell = document.getElementById("landing-shell");

    if (!stageEl || !svg) return null;

    var reducedMotionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : { matches: false };

    var target = { px: 0, py: 0, hx: 0, hy: 0, rot: 0, prx: 0, pry: 0, prox: 0 };
    var current = { px: 0, py: 0, hx: 0, hy: 0, rot: 0, prx: 0, pry: 0, prox: 0 };
    var rafId = null;
    var wasClose = false;
    var lastBlinkAt = 0;

    function triggerFriendlyBlink() {
      var now = Date.now();
      if (now - lastBlinkAt < 2600 || reducedMotionQuery.matches) return;
      lastBlinkAt = now;
      stageEl.classList.remove("is-blinking-now");
      // Force quick reflow to restart single blink cleanly
      void stageEl.offsetWidth;
      stageEl.classList.add("is-blinking-now");
      window.setTimeout(function () {
        stageEl.classList.remove("is-blinking-now");
      }, 280);
    }

    function applyVars() {
      stageEl.style.setProperty("--pupil-x", current.px.toFixed(2) + "px");
      stageEl.style.setProperty("--pupil-y", current.py.toFixed(2) + "px");
      stageEl.style.setProperty("--head-shift-x", current.hx.toFixed(2) + "px");
      stageEl.style.setProperty("--head-shift-y", current.hy.toFixed(2) + "px");
      stageEl.style.setProperty("--head-rotate", current.rot.toFixed(2) + "deg");
      stageEl.style.setProperty("--parallax-x", current.prx.toFixed(2) + "px");
      stageEl.style.setProperty("--parallax-y", current.pry.toFixed(2) + "px");
      stageEl.style.setProperty("--proximity", current.prox.toFixed(3));

      // Subtle expression response: smile widens slightly & cheeks warm as cursor approaches
      if (smilePath) {
        var curveY = 172 + current.prox * 5.2;
        var edgeX = current.prox * 2.4;
        smilePath.setAttribute(
          "d",
          "M" +
            (188 - edgeX).toFixed(1) +
            " 162 Q200 " +
            curveY.toFixed(1) +
            " " +
            (212 + edgeX).toFixed(1) +
            " 162"
        );
      }
      var blushOpacity = (0.28 + current.prox * 0.28).toFixed(2);
      if (blushLeft) blushLeft.setAttribute("opacity", blushOpacity);
      if (blushRight) blushRight.setAttribute("opacity", blushOpacity);
    }

    function step() {
      rafId = null;
      if (reducedMotionQuery.matches) return;

      current.px += (target.px - current.px) * cfg.lerp;
      current.py += (target.py - current.py) * cfg.lerp;
      current.hx += (target.hx - current.hx) * cfg.lerp;
      current.hy += (target.hy - current.hy) * cfg.lerp;
      current.rot += (target.rot - current.rot) * cfg.lerp;
      current.prx += (target.prx - current.prx) * cfg.lerp;
      current.pry += (target.pry - current.pry) * cfg.lerp;
      current.prox += (target.prox - current.prox) * cfg.lerp;

      applyVars();

      var delta =
        Math.abs(target.px - current.px) +
        Math.abs(target.py - current.py) +
        Math.abs(target.hx - current.hx) +
        Math.abs(target.hy - current.hy) +
        Math.abs(target.rot - current.rot) +
        Math.abs(target.prx - current.prx) +
        Math.abs(target.pry - current.pry) +
        Math.abs(target.prox - current.prox);

      if (delta > 0.03) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function schedule() {
      if (rafId === null && !reducedMotionQuery.matches) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function updateFromPointer(clientX, clientY) {
      if (reducedMotionQuery.matches) return;
      if (landingShell && landingShell.hidden) return;

      var rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      var faceX = rect.left + rect.width * 0.5;
      var faceY = rect.top + rect.height * 0.335;

      var dx = clientX - faceX;
      var dy = clientY - faceY;
      var dist = Math.hypot(dx, dy);

      var scaleX = Math.max(window.innerWidth, 480) * 0.38;
      var scaleY = Math.max(window.innerHeight, 480) * 0.42;

      var normX = Math.max(-1, Math.min(1, dx / scaleX));
      var normY = Math.max(-1, Math.min(1, dy / scaleY));

      var clamped = clampEllipse(
        normX * cfg.maxPupilX,
        normY * cfg.maxPupilY,
        cfg.maxPupilX,
        cfg.maxPupilY
      );

      var proximity = Math.max(0, Math.min(1, 1 - dist / cfg.proximityRadius));
      var isCloseNow = proximity > 0.52;
      if (isCloseNow && !wasClose) {
        triggerFriendlyBlink();
      }
      wasClose = isCloseNow;

      target.px = clamped.x;
      target.py = clamped.y;
      target.hx = normX * cfg.maxHeadShiftX;
      target.hy = normY * cfg.maxHeadShiftY;
      target.rot = normX * cfg.maxHeadTiltDeg + normY * 2.0 * (normX >= 0 ? 1 : -1);
      target.prx = normX * cfg.maxParallaxX;
      target.pry = normY * cfg.maxParallaxY;
      target.prox = proximity;

      schedule();
    }

    function reset() {
      target.px = 0;
      target.py = 0;
      target.hx = 0;
      target.hy = 0;
      target.rot = 0;
      target.prx = 0;
      target.pry = 0;
      target.prox = 0;
      wasClose = false;
      schedule();
    }

    function onPointerMove(e) {
      updateFromPointer(e.clientX, e.clientY);
    }

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", function (ev) {
        if (ev.matches) {
          target = { px: 0, py: 0, hx: 0, hy: 0, rot: 0, prx: 0, pry: 0, prox: 0 };
          current = { px: 0, py: 0, hx: 0, hy: 0, rot: 0, prx: 0, pry: 0, prox: 0 };
          applyVars();
        }
      });
    }

    applyVars();

    return {
      reset: reset,
      updateFromPointer: updateFromPointer,
      destroy: function () {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", reset);
        window.removeEventListener("blur", reset);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      }
    };
  }

  function init() {
    var stage = document.getElementById("hero-mascot-stage");
    if (stage) {
      global.RobotMascot._instance = createController(stage);
    }
  }

  global.RobotMascot = {
    createController: createController,
    _instance: null
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
