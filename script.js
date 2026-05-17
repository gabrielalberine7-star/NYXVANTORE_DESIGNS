(() => {
  "use strict";

  const LOCAL_KEY = "nyxvantore_local_projects";
  const featuredIds = ["obsidian-awakening", "kurobyte-nexus"];
  const baseProjects = Array.isArray(window.projects) ? window.projects : [];

  const state = {
    activeCategory: "Todos",
    searchTerm: "",
    localProjects: loadLocalProjects(),
    lastFocusedElement: null,
    clearPending: false,
    clearResetTimer: null
  };

  const els = {
    body: document.body,
    header: document.querySelector(".site-header"),
    navToggle: document.querySelector(".nav-toggle"),
    navMenu: document.querySelector("#primary-menu"),
    portfolioGrid: document.querySelector("#portfolio-grid"),
    featuredGrid: document.querySelector("#featured-grid"),
    filters: document.querySelector("#category-filters"),
    search: document.querySelector("#portfolio-search"),
    emptyState: document.querySelector("#empty-state"),
    modal: document.querySelector("#project-modal"),
    modalDialog: document.querySelector(".modal-dialog"),
    modalContent: document.querySelector("#modal-content"),
    editorToggle: document.querySelector("#editor-toggle"),
    editorPanel: document.querySelector("#editor-panel"),
    form: document.querySelector("#project-form"),
    exportButton: document.querySelector("#export-json"),
    clearButton: document.querySelector("#clear-local"),
    exportWrap: document.querySelector("#export-output-wrap"),
    exportOutput: document.querySelector("#export-output"),
    cursorGlow: document.querySelector(".cursor-glow"),
    canvas: document.querySelector("#bg-canvas")
  };

  document.addEventListener("DOMContentLoaded", init);
  window.addEventListener("load", () => {
    window.setTimeout(() => document.body.classList.add("is-loaded"), 620);
  });

  function init() {
    setupHeader();
    setupCursorGlow();
    setupCanvasBackground();
    setupReveal();
    setupTilt();
    setupPortfolioControls();
    setupModal();
    setupEditor();
    renderAll();
  }

  function getAllProjects() {
    return [...baseProjects, ...state.localProjects];
  }

  function loadLocalProjects() {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.warn("Projetos locais ignorados por JSON inválido.", error);
      return [];
    }
  }

  function saveLocalProjects() {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state.localProjects));
  }

  function renderAll() {
    renderFilters();
    renderFeatured();
    renderPortfolio();
    updateCounters();
    requestAnimationFrame(() => {
      observeReveals();
      bindTiltCards();
    });
  }

  function setupHeader() {
    const updateHeader = () => {
      els.header.classList.toggle("is-scrolled", window.scrollY > 16);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    els.navToggle.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("nav-open");
      els.navToggle.setAttribute("aria-expanded", String(isOpen));
      els.navToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    });

    els.navMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  function closeMobileMenu() {
    document.body.classList.remove("nav-open");
    els.navToggle.setAttribute("aria-expanded", "false");
    els.navToggle.setAttribute("aria-label", "Abrir menu");
  }

  function setupCursorGlow() {
    const updatePointer = (event) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
      if (els.cursorGlow) {
        els.cursorGlow.style.opacity = "1";
      }
    };

    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("pointerleave", () => {
      if (els.cursorGlow) {
        els.cursorGlow.style.opacity = "0";
      }
    });
  }

  function setupCanvasBackground() {
    const canvas = els.canvas;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const context = canvas.getContext("2d");
    const pointer = { x: 0.5, y: 0.5 };
    const particles = Array.from({ length: 70 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00045,
      vy: (Math.random() - 0.5) * 0.00045,
      size: index % 9 === 0 ? 1.8 : 1
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      context.clearRect(0, 0, width, height);
      context.strokeStyle = "rgba(255, 255, 255, 0.12)";
      context.fillStyle = "rgba(255, 255, 255, 0.58)";

      particles.forEach((particle) => {
        particle.x += particle.vx + (pointer.x - 0.5) * 0.00006;
        particle.y += particle.vy + (pointer.y - 0.5) * 0.00006;

        if (particle.x < 0) particle.x = 1;
        if (particle.x > 1) particle.x = 0;
        if (particle.y < 0) particle.y = 1;
        if (particle.y > 1) particle.y = 0;

        context.beginPath();
        context.arc(particle.x * width, particle.y * height, particle.size, 0, Math.PI * 2);
        context.fill();
      });

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i];
          const b = particles[j];
          const dx = (a.x - b.x) * width;
          const dy = (a.y - b.y) * height;
          const distance = Math.hypot(dx, dy);
          if (distance < 148) {
            context.globalAlpha = 1 - distance / 148;
            context.beginPath();
            context.moveTo(a.x * width, a.y * height);
            context.lineTo(b.x * width, b.y * height);
            context.stroke();
          }
        }
      }
      context.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.x = event.clientX / Math.max(window.innerWidth, 1);
        pointer.y = event.clientY / Math.max(window.innerHeight, 1);
      },
      { passive: true }
    );
    window.addEventListener("resize", resize);
    resize();
    draw();
  }

  function setupReveal() {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    window.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            window.revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px 0px 0px" }
    );

    observeReveals();
  }

  function observeReveals() {
    if (!window.revealObserver) return;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => {
      window.revealObserver.observe(element);
    });
  }

  function setupTilt() {
    document.addEventListener("pointerout", (event) => {
      const card = event.target.closest(".tilt-card");
      if (!card || card.contains(event.relatedTarget)) return;
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  }

  function bindTiltCards() {
    document.querySelectorAll(".tilt-card:not([data-tilt-bound])").forEach((card) => {
      card.dataset.tiltBound = "true";
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateX = (0.5 - y) * 7;
        const rotateY = (x - 0.5) * 8;
        card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
      });
    });
  }

  function setupPortfolioControls() {
    els.search.addEventListener("input", (event) => {
      state.searchTerm = event.target.value.trim().toLowerCase();
      renderPortfolio();
    });

    els.filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      state.activeCategory = button.dataset.category;
      renderFilters();
      renderPortfolio();
    });
  }

  function renderFilters() {
    const categories = ["Todos", ...new Set(getAllProjects().map((project) => project.category))];
    if (!categories.includes(state.activeCategory)) {
      state.activeCategory = "Todos";
    }

    els.filters.innerHTML = "";

    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-button";
      button.dataset.category = category;
      button.textContent = category;
      button.setAttribute("aria-pressed", String(category === state.activeCategory));
      if (category === state.activeCategory) {
        button.classList.add("is-active");
      }
      els.filters.append(button);
    });
  }

  function renderFeatured() {
    const projectsToShow = getAllProjects().filter((project) => featuredIds.includes(project.id));
    els.featuredGrid.innerHTML = "";
    projectsToShow.forEach((project) => {
      els.featuredGrid.append(createProjectCard(project, true));
    });
  }

  function renderPortfolio() {
    const filtered = getFilteredProjects();
    els.portfolioGrid.innerHTML = "";
    filtered.forEach((project) => {
      els.portfolioGrid.append(createProjectCard(project, false));
    });
    els.emptyState.hidden = filtered.length > 0;
    bindTiltCards();
  }

  function getFilteredProjects() {
    return getAllProjects().filter((project) => {
      const matchesCategory =
        state.activeCategory === "Todos" || project.category === state.activeCategory;
      const haystack = [
        project.title,
        project.category,
        project.shortDescription,
        ...(Array.isArray(project.tags) ? project.tags : [])
      ]
        .join(" ")
        .toLowerCase();
      return matchesCategory && haystack.includes(state.searchTerm);
    });
  }

  function createProjectCard(project, featured) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `${featured ? "featured-card" : "project-card"} reveal tilt-card`;
    button.setAttribute("aria-label", `Abrir projeto ${project.title}`);
    button.addEventListener("click", () => openModal(project.id));

    const media = createProjectMedia(project, "project-image-shell");
    const body = document.createElement("div");
    body.className = "project-body";

    const meta = document.createElement("div");
    meta.className = "project-meta";
    meta.textContent = `${project.category} / ${project.year || ""}`;

    const title = document.createElement("h3");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.shortDescription;

    body.append(meta, title, description, createTagList(project.tags, featured ? 4 : 3));
    button.append(media, body);
    return button;
  }

  function createProjectMedia(project, className) {
    const media = document.createElement("div");
    media.className = className;

    const fallback = document.createElement("div");
    fallback.className = "project-fallback";
    const fallbackText = document.createElement("span");
    fallbackText.textContent = project.title || "NyxVantore";
    fallback.append(fallbackText);

    if (project.mainImage) {
      const img = document.createElement("img");
      img.src = project.mainImage;
      img.alt = `Imagem do projeto ${project.title}`;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        media.classList.add("image-missing");
      });
      media.append(img);
    } else {
      media.classList.add("image-missing");
    }

    media.append(fallback);
    return media;
  }

  function createTagList(tags = [], limit = tags.length) {
    const list = document.createElement("div");
    list.className = "tag-list";
    tags.slice(0, limit).forEach((tag) => {
      const item = document.createElement("span");
      item.className = "tag";
      item.textContent = tag;
      list.append(item);
    });
    return list;
  }

  function setupModal() {
    els.modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-modal-close]")) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (els.modal.hidden) return;
      if (event.key === "Escape") {
        closeModal();
      }
      if (event.key === "Tab") {
        trapModalFocus(event);
      }
    });
  }

  function openModal(projectId) {
    const project = getAllProjects().find((item) => item.id === projectId);
    if (!project) return;

    state.lastFocusedElement = document.activeElement;
    renderModal(project);
    els.modal.hidden = false;
    els.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      els.modal.classList.add("is-open");
      const closeButton = els.modal.querySelector(".modal-close");
      closeButton.focus();
    });
  }

  function closeModal() {
    els.modal.classList.remove("is-open");
    els.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      els.modal.hidden = true;
      els.modalContent.innerHTML = "";
      if (state.lastFocusedElement) {
        state.lastFocusedElement.focus();
      }
    }, 220);
  }

  function renderModal(project) {
    els.modalContent.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "modal-grid";

    const media = createProjectMedia(project, "modal-media");
    const info = document.createElement("div");
    info.className = "modal-info";

    const category = document.createElement("p");
    category.className = "eyebrow";
    category.textContent = project.category;

    const title = document.createElement("h2");
    title.id = "modal-title";
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.fullDescription || project.shortDescription;

    const facts = document.createElement("div");
    facts.className = "modal-facts";
    facts.append(
      createFact("Ano", project.year || "N/A"),
      createFact("Tipo", project.type || "Projeto"),
      createFact("Status", project.fictional ? "Fictício" : "Real"),
      createFact("Categoria", project.category || "Livre")
    );

    info.append(category, title, description, facts, createTagList(project.tags, 12));

    const safeLink = getSafeLink(project.link);
    if (safeLink) {
      const link = document.createElement("a");
      link.className = "btn btn-ghost modal-link";
      link.href = safeLink;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Abrir link";
      info.append(link);
    }

    grid.append(media, info);
    els.modalContent.append(grid);
  }

  function createFact(label, value) {
    const fact = document.createElement("div");
    const strong = document.createElement("strong");
    const span = document.createElement("span");
    strong.textContent = value;
    span.textContent = label;
    fact.append(strong, span);
    return fact;
  }

  function trapModalFocus(event) {
    const focusable = els.modal.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setupEditor() {
    els.editorToggle.addEventListener("click", () => {
      const isOpening = els.editorPanel.hidden;
      els.editorPanel.hidden = !isOpening;
      els.editorToggle.setAttribute("aria-expanded", String(isOpening));
      if (isOpening) {
        els.editorPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        const firstInput = els.form.querySelector("input");
        window.setTimeout(() => firstInput.focus(), 260);
      }
    });

    els.form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(els.form);
      const title = String(formData.get("title") || "").trim();
      const category = String(formData.get("category") || "").trim();
      const mainImage = String(formData.get("mainImage") || "").trim();
      const tags = String(formData.get("tags") || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      const project = {
        id: `${slugify(title)}-${Date.now()}`,
        title,
        category,
        shortDescription: String(formData.get("shortDescription") || "").trim(),
        fullDescription: String(formData.get("fullDescription") || "").trim(),
        mainImage,
        images: mainImage ? [mainImage] : [],
        tags,
        year: Number(formData.get("year")) || new Date().getFullYear(),
        type: String(formData.get("type") || "").trim(),
        fictional: formData.get("fictional") === "true",
        link: String(formData.get("link") || "").trim()
      };

      state.localProjects.push(project);
      saveLocalProjects();
      els.form.reset();
      els.form.elements.year.value = new Date().getFullYear();
      state.activeCategory = "Todos";
      state.searchTerm = "";
      els.search.value = "";
      renderAll();
      document.querySelector("#portfolio").scrollIntoView({ behavior: "smooth" });
    });

    els.exportButton.addEventListener("click", () => {
      els.exportWrap.hidden = false;
      els.exportOutput.value = JSON.stringify(getAllProjects(), null, 2);
      els.exportOutput.focus();
      els.exportOutput.select();
    });

    els.clearButton.addEventListener("click", () => {
      const hasProjects = state.localProjects.length > 0;
      if (!hasProjects) return;

      if (!state.clearPending) {
        state.clearPending = true;
        els.clearButton.textContent = "Confirmar limpeza";
        window.clearTimeout(state.clearResetTimer);
        state.clearResetTimer = window.setTimeout(resetClearButton, 4200);
        return;
      }

      state.localProjects = [];
      saveLocalProjects();
      renderAll();
      els.exportWrap.hidden = true;
      els.exportOutput.value = "";
      resetClearButton();
    });
  }

  function resetClearButton() {
    state.clearPending = false;
    window.clearTimeout(state.clearResetTimer);
    els.clearButton.textContent = "Limpar projetos locais";
  }

  function updateCounters() {
    const allProjects = getAllProjects();
    const categories = new Set(allProjects.map((project) => project.category));
    const values = {
      projects: allProjects.length,
      services: document.querySelectorAll(".service-card").length,
      categories: categories.size
    };

    Object.entries(values).forEach(([key, value]) => {
      const element = document.querySelector(`[data-counter="${key}"]`);
      if (!element) return;
      animateNumber(element, value);
    });
  }

  function animateNumber(element, target) {
    const start = Number(element.textContent) || 0;
    const duration = 700;
    const startedAt = performance.now();

    function tick(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(start + (target - start) * eased);
      element.textContent = String(value).padStart(2, "0");
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }

  function slugify(value) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  function getSafeLink(link) {
    if (!link) return "";
    try {
      const url = new URL(link, window.location.href);
      return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  }
})();
