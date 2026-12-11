(() => {
  "use strict";

  const THEME_STORAGE_KEY = "portfolio-theme";
  const TYPED_ROLES = [
    "Software Developer",
    "Full Stack Developer",
    "Problem Solver",
    "Java Programmer"
  ];

  function initThemeToggle() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById("themeToggle");
    if (!toggleBtn) return;

    const applyTheme = (theme) => {
      const normalized = theme === "light" ? "light" : "dark";
      root.setAttribute("data-theme", normalized);
      toggleBtn.setAttribute("aria-pressed", String(normalized === "light"));
      toggleBtn.setAttribute(
        "title",
        normalized === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      try {
        localStorage.setItem(THEME_STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage errors in restricted environments
      }
    };

    let initialTheme = "dark";
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        initialTheme = saved;
      }
    } catch (_) {
      initialTheme = "dark";
    }
    applyTheme(initialTheme);

    toggleBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  function initTypingAnimation() {
    const target = document.getElementById("typedRole");
    if (!target) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      target.textContent = TYPED_ROLES[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = TYPED_ROLES[0].length;
    let isDeleting = true;

    const tick = () => {
      const currentWord = TYPED_ROLES[roleIndex];

      if (isDeleting) {
        charIndex = Math.max(0, charIndex - 1);
      } else {
        charIndex = Math.min(currentWord.length, charIndex + 1);
      }

      target.textContent = currentWord.slice(0, charIndex);

      let delay = isDeleting ? 48 : 85;

      if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        delay = 1700;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % TYPED_ROLES.length;
        delay = 320;
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(tick, 1800);
  }

  function initNavigationAndScroll() {
    const progressBar = document.getElementById("scrollProgress");
    const header = document.getElementById("siteHeader");
    const backToTopBtn = document.getElementById("backToTop");
    const navCollapseEl = document.getElementById("navbarContent");
    const navLinks = Array.from(document.querySelectorAll("#mainNavLinks .nav-link"));
    const trackedSections = navLinks
      .map((link) => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return null;
        const section = document.querySelector(href);
        return section ? { id: href.slice(1), el: section, link } : null;
      })
      .filter(Boolean);

    const setActiveLink = (activeId) => {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("active", isMatch);
        if (isMatch) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const updateActiveNavLink = (scrollTop) => {
      if (!trackedSections.length) return;
      const docBottom = window.innerHeight + scrollTop;
      if (docBottom >= document.documentElement.scrollHeight - 40) {
        setActiveLink(trackedSections[trackedSections.length - 1].id);
        return;
      }

      const headerOffset = 120;
      let currentId = trackedSections[0].id;
      for (const item of trackedSections) {
        if (item.el.offsetTop - headerOffset <= scrollTop) {
          currentId = item.id;
        }
      }
      setActiveLink(currentId);
    };

    const updateScrollUI = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

      if (progressBar) {
        progressBar.style.width = `${progress.toFixed(2)}%`;
      }
      if (header) {
        header.classList.toggle("scrolled", scrollTop > 16);
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle("visible", scrollTop > 360);
      }
      updateActiveNavLink(scrollTop);
    };

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Close mobile menu and update active state when clicking a section link
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const href = link.getAttribute("href");
        if (href && href.startsWith("#")) {
          setActiveLink(href.slice(1));
        }
        if (navCollapseEl && navCollapseEl.classList.contains("show") && window.bootstrap) {
          const collapseInstance = window.bootstrap.Collapse.getOrCreateInstance(navCollapseEl);
          collapseInstance.hide();
        }
      });
    });
  }

  function initRevealAnimations() {
    const revealItems = document.querySelectorAll(".reveal");
    if (!revealItems.length) return;

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    const feedbackEl = document.getElementById("formFeedback");
    if (!form || !feedbackEl) return;

    const fields = {
      name: {
        input: document.getElementById("contactName"),
        validate: (val) => val.trim().length >= 2
      },
      email: {
        input: document.getElementById("contactEmail"),
        validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim())
      },
      subject: {
        input: document.getElementById("contactSubject"),
        validate: (val) => val.trim().length >= 3
      },
      message: {
        input: document.getElementById("contactMessage"),
        validate: (val) => val.trim().length >= 10
      }
    };

    const setFieldState = (fieldObj, isValid) => {
      if (!fieldObj.input) return;
      fieldObj.input.classList.toggle("is-valid", isValid);
      fieldObj.input.classList.toggle("is-invalid", !isValid);
    };

    Object.values(fields).forEach((fieldObj) => {
      if (!fieldObj.input) return;
      fieldObj.input.addEventListener("input", () => {
        if (fieldObj.input.classList.contains("is-invalid") || fieldObj.input.classList.contains("is-valid")) {
          setFieldState(fieldObj, fieldObj.validate(fieldObj.input.value));
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let allValid = true;
      Object.values(fields).forEach((fieldObj) => {
        const valid = fieldObj.input ? fieldObj.validate(fieldObj.input.value) : false;
        setFieldState(fieldObj, valid);
        if (!valid) {
          allValid = false;
        }
      });

      feedbackEl.classList.remove("d-none", "feedback-success", "feedback-error");
      feedbackEl.replaceChildren();

      if (!allValid) {
        feedbackEl.classList.add("feedback-error");
        const errorText = document.createElement("p");
        errorText.className = "mb-0";
        errorText.textContent = "Please fix the highlighted fields before continuing.";
        feedbackEl.appendChild(errorText);
        return;
      }

      const senderName = fields.name.input.value.trim();
      const senderEmail = fields.email.input.value.trim();
      const subject = fields.subject.input.value.trim();
      const messageBody = fields.message.input.value.trim();

      const emailBody = `From: ${senderName} (${senderEmail})\n\n${messageBody}`;
      const mailtoHref =
        `mailto:sripradeep48xk@gmail.com?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(emailBody)}`;

      feedbackEl.classList.add("feedback-success");

      const statusMsg = document.createElement("p");
      statusMsg.className = "mb-2";
      statusMsg.textContent =
        "Validation passed. Since this portfolio is a static site with no backend server, no message was transmitted automatically. You can launch your email app with the pre-filled message below:";

      const actionsRow = document.createElement("div");
      actionsRow.className = "d-flex flex-wrap gap-2";

      const mailtoBtn = document.createElement("a");
      mailtoBtn.href = mailtoHref;
      mailtoBtn.className = "btn btn-sm btn-primary-gradient";
      mailtoBtn.textContent = "Open in Email Client";

      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "btn btn-sm btn-outline-glass";
      clearBtn.textContent = "Clear Form";
      clearBtn.addEventListener("click", () => {
        form.reset();
        Object.values(fields).forEach((f) => {
          if (f.input) f.input.classList.remove("is-valid", "is-invalid");
        });
        feedbackEl.classList.add("d-none");
        feedbackEl.replaceChildren();
      });

      actionsRow.append(mailtoBtn, clearBtn);
      feedbackEl.append(statusMsg, actionsRow);
    });
  }

  function initFooterYear() {
    const yearEl = document.getElementById("currentYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initTypingAnimation();
    initNavigationAndScroll();
    initRevealAnimations();
    initContactForm();
    initFooterYear();
  });
})();
