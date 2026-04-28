document.addEventListener("DOMContentLoaded", () => {
  const stage = document.querySelector(".js-intelligence-stage");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initHeroStage = () => {
    if (!stage) {
      return;
    }

    const windowEl = stage.querySelector(".scrub-window");
    const track = stage.querySelector(".scrub-track");
    const ticks = Array.from(stage.querySelectorAll(".scrub-tick"));
    const copies = Array.from(stage.querySelectorAll(".scrub-copy"));

    if (!windowEl || !track || ticks.length === 0 || copies.length === 0) {
      return;
    }

    const sequence = [0, 1, 2, 1];
    let sequenceIndex = 0;

    const syncStage = () => {
      const activeEvent = sequence[sequenceIndex];
      const activeTick = ticks[activeEvent];

      if (!activeTick) {
        return;
      }

      ticks.forEach((tick, index) => {
        tick.classList.toggle("is-active", index === activeEvent);
      });

      copies.forEach((copy, index) => {
        copy.classList.toggle("is-active", index === activeEvent);
      });

      const activeCenter = activeTick.offsetLeft + activeTick.offsetWidth / 2;
      const windowCenter = windowEl.clientWidth / 2;
      track.style.transform = `translateX(${windowCenter - activeCenter}px)`;
    };

    const advance = () => {
      sequenceIndex = (sequenceIndex + 1) % sequence.length;
      syncStage();
    };

    requestAnimationFrame(syncStage);
    window.addEventListener("resize", syncStage);

    if (!prefersReducedMotion) {
      window.setInterval(advance, 2600);
    }
  };

  const initDemoFormFocus = () => {
    const fields = document.querySelectorAll(".demo-form .form-field");

    fields.forEach((field) => {
      const control = field.querySelector("input, select, textarea");

      if (!control || control.disabled) {
        return;
      }

      field.addEventListener("pointerdown", (event) => {
        if (event.target.closest("input, select, textarea, option, button, a")) {
          return;
        }

        event.preventDefault();
        control.focus();
      });
    });
  };

  const initDemoFormSubmission = () => {
    const form = document.querySelector(".demo-form");

    if (!form) {
      return;
    }

    const apiBase = (form.dataset.apiBase || "").replace(/\/$/, "");
    const submitButton = form.querySelector('button[type="submit"]');
    const status = form.querySelector(".demo-form-status");

    const setStatus = (message, kind = "") => {
      if (!status) {
        return;
      }
      status.textContent = message;
      status.className = `demo-form-status${kind ? ` is-${kind}` : ""}`;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!apiBase) {
        setStatus("Demo form API is not configured yet.", "error");
        return;
      }

      if (!form.reportValidity()) {
        return;
      }

      const payload = Object.fromEntries(new FormData(form).entries());

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }
      setStatus("Sending request...");

      try {
        const response = await fetch(`${apiBase}/demo-requests`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        let body = {};
        try {
          body = await response.json();
        } catch (jsonError) {
          body = {};
        }

        if (!response.ok) {
          throw new Error(body.detail || body.message || "Request failed");
        }

        form.reset();
        setStatus("Request received. We will follow up shortly.", "success");
      } catch (error) {
        setStatus(error.message || "Unable to send request.", "error");
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Schedule a Demo";
        }
      }
    });
  };

  initHeroStage();
  initDemoFormFocus();
  initDemoFormSubmission();
});
