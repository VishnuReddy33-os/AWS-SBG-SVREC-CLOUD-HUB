(() => {
  const resources = window.learningResources || [];
  const grid = document.getElementById("resource-grid");
  const search = document.getElementById("resource-search");
  const category = document.getElementById("category-filter");
  const sort = document.getElementById("sort-order");
  const count = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");
  const filterWrap = document.querySelector(".filter-wrap");
  const filterToggle = document.getElementById("filter-toggle");
  const filterMenu = document.getElementById("filter-menu");
  const filterIndicator = document.getElementById("filter-indicator");
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("primary-nav");
  const header = document.querySelector(".site-header");
  const navLinks = Array.from(navigation.querySelectorAll(".nav-link"));
  let activeView = "cards";
  let navigationUpdateQueued = false;
  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  let revealObserver = null;

  if ((!reducedMotionQuery || !reducedMotionQuery.matches) && "IntersectionObserver" in window) {
    document.body.classList.add("scroll-motion-ready");
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("scroll-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
  }

  function observeScrollReveal(targets) {
    if (!revealObserver) return;
    targets.forEach((target) => {
      target.classList.add("scroll-reveal");
      revealObserver.observe(target);
    });
  }

  function setFilterMenuOpen(isOpen) {
    filterToggle.setAttribute("aria-expanded", String(isOpen));
    filterMenu.hidden = !isOpen;
  }

  function renderResources() {
    const query = search.value.trim().toLowerCase();
    const selectedCategory = category.value;
    const visible = resources.filter((resource) => {
      const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;
      const matchesQuery = `${resource.title} ${resource.description} ${resource.category}`.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sort.value === "az") visible.sort((a, b) => a.title.localeCompare(b.title));
    if (sort.value === "za") visible.sort((a, b) => b.title.localeCompare(a.title));

    if (revealObserver) {
      grid.querySelectorAll(".scroll-reveal").forEach((card) => revealObserver.unobserve(card));
    }
    grid.classList.toggle("is-list", activeView === "list");
    grid.innerHTML = visible.map((resource, index) => `
      <article class="resource-card">
        <div class="card-art art-${resource.art}" aria-hidden="true">
          <span class="card-symbol">${resource.symbol}</span>
          <span class="card-label">RESOURCE</span>
          <span class="card-cap">${index % 2 === 0 ? "◆" : "✦"}</span>
        </div>
        <div class="card-body">
          <h3>${resource.title}</h3>
          <p>${resource.description}</p>
          ${resource.access ? `<p class="card-access">${resource.access}</p>` : ""}
          <div class="card-footer">
            <a class="official-link" href="${resource.url}" target="_blank" rel="noopener noreferrer">
              <span class="external-icon" aria-hidden="true">↗</span> Open Official Page <span class="card-arrow" aria-hidden="true">›</span>
            </a>
            <span class="card-category">${resource.category}</span>
          </div>
        </div>
      </article>
    `).join("");
    observeScrollReveal(grid.querySelectorAll(".resource-card"));
    count.textContent = `${visible.length} ${visible.length === 1 ? "resource" : "resources"} found`;
    emptyState.hidden = visible.length !== 0;
    grid.hidden = visible.length === 0;
    filterIndicator.hidden = category.value === "all";
  }

  search.addEventListener("input", renderResources);
  category.addEventListener("change", renderResources);
  sort.addEventListener("change", renderResources);
  filterToggle.addEventListener("click", () => {
    setFilterMenuOpen(filterMenu.hidden);
  });
  document.getElementById("filter-clear").addEventListener("click", () => {
    search.value = "";
    category.value = "all";
    renderResources();
    setFilterMenuOpen(false);
    search.focus();
  });
  document.addEventListener("click", (event) => {
    if (!filterMenu.hidden && !filterWrap.contains(event.target)) setFilterMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || filterMenu.hidden) return;
    setFilterMenuOpen(false);
    filterToggle.focus();
  });
  document.querySelectorAll(".view-button").forEach((button) => {
    button.addEventListener("click", () => {
      activeView = button.dataset.view;
      document.querySelectorAll(".view-button").forEach((option) => {
        const selected = option === button;
        option.classList.toggle("is-selected", selected);
        option.setAttribute("aria-pressed", String(selected));
      });
      renderResources();
    });
  });
  function closeNavigation(returnFocus) {
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    if (returnFocus) menuToggle.focus();
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isOpen);
    if (!isOpen) navigation.querySelector("a").focus();
  });
  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (menuToggle.getAttribute("aria-expanded") === "true") closeNavigation(true);
    });
  });

  document.addEventListener("click", (event) => {
    if (menuToggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
      closeNavigation(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
    event.preventDefault();
    closeNavigation(true);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100 && menuToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation(false);
    }
  });

  const navTargets = navLinks.map((link) => ({
    link,
    target: document.getElementById(link.hash.slice(1))
  })).filter((item) => item.target);

  function updateActiveNavigation() {
    const marker = header.offsetHeight + 20;
    let activeLink = navLinks[0];
    let nearestTop = Number.NEGATIVE_INFINITY;

    navTargets.forEach(({ link, target }) => {
      const targetTop = target.getBoundingClientRect().top;
      if (targetTop <= marker && targetTop > nearestTop) {
        activeLink = link;
        nearestTop = targetTop;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      activeLink = navLinks.find((link) => link.hash === "#about") || activeLink;
    }

    navLinks.forEach((link) => {
      const isActive = link === activeLink;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function scheduleNavigationUpdate() {
    if (navigationUpdateQueued) return;
    navigationUpdateQueued = true;
    window.requestAnimationFrame(() => {
      navigationUpdateQueued = false;
      updateActiveNavigation();
    });
  }

  window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("resize", scheduleNavigationUpdate);
  window.addEventListener("hashchange", scheduleNavigationUpdate);
  updateActiveNavigation();

  observeScrollReveal(document.querySelectorAll(
    ".section-heading,.learning-path-heading,.roadmap-progress,.challenge-intro,.challenge-progress-panel,.challenge-day-card,.projects-heading,.project-card,.after-workshop-heading"
  ));

  const copyrightYear = document.getElementById("copyright-year");
  if (copyrightYear) {
    const currentYear = String(new Date().getFullYear());
    copyrightYear.textContent = currentYear;
    copyrightYear.dateTime = currentYear;
  }

  const awsSocialLinks = Object.freeze({
    youtube: "https://www.youtube.com/user/AmazonWebServices/Cloud",
    instagram: "https://www.instagram.com/amazonwebservices/",
    linkedin: "https://www.linkedin.com/company/amazon-web-services/"
  });
  document.querySelectorAll("[data-aws-social]").forEach((link) => {
    const platform = link.dataset.awsSocial;
    if (Object.prototype.hasOwnProperty.call(awsSocialLinks, platform)) {
      link.href = awsSocialLinks[platform];
    }
  });

  renderResources();
})();