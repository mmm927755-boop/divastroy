(() => {
  const header = document.querySelector("[data-header]");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const body = document.body;

  const onScroll = () => {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeNav = () => {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Открыть меню");
    body.classList.remove("menu-open");
  };

  if (nav && toggle) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeNav();
        return;
      }
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Закрыть меню");
      body.classList.add("menu-open");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeNav();
    });
  }

  const revealItems = document.querySelectorAll("[data-reveal]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const form = document.querySelector("[data-contact-form]");

  if (form) {
    const status = form.querySelector(".form-status");
    const submitButton = form.querySelector('button[type="submit"]');
    const endpoint = form.dataset.endpoint;
    const defaultButton = submitButton ? submitButton.innerHTML : "";
    let isSending = false;

    const setStatus = (state, html) => {
      if (!status) return;
      status.className = `form-status is-${state}`;
      status.innerHTML = html;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (isSending) return;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (!endpoint) return;

      const honeypot = form.querySelector('input[name="_honey"]');

      if (honeypot && honeypot.value.trim()) {
        form.reset();
        setStatus("success", "Спасибо! Заявка отправлена — свяжемся с вами, чтобы обсудить детали.");
        return;
      }

      isSending = true;
      form.setAttribute("aria-busy", "true");
      setStatus("pending", "Отправляем заявку…");

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Отправляем…";
      }

      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        form.reset();
        setStatus("success", "Спасибо! Заявка отправлена — свяжемся с вами, чтобы обсудить детали.");
      } catch (error) {
        setStatus(
          "error",
          'Не удалось отправить заявку. Попробуйте ещё раз или свяжитесь с нами: <a href="tel:+79804708494">+7 980 470-84-94</a>, <a href="mailto:Di-Va-Stroy@yandex.ru">Di-Va-Stroy@yandex.ru</a>.'
        );
      } finally {
        window.clearTimeout(timeout);
        isSending = false;
        form.removeAttribute("aria-busy");

        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = defaultButton;
        }
      }
    });
  }

  document.querySelectorAll("[data-year]").forEach((item) => {
    item.textContent = String(new Date().getFullYear());
  });
})();
