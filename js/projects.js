(() => {
  const section = document.getElementById("projects");
  if (!section) return;

  const storageKey = "svrec-cloud-project-explored-v1";
  const cards = Array.from(section.querySelectorAll(".project-card"));
  const projectIds = cards.map((card) => card.dataset.project);
  const status = document.getElementById("project-status");
  const exploredProjects = readProgress();
  const filterButtons = Array.from(section.querySelectorAll("[data-project-filter]"));
  let activeFilter = "all";

  function announce(message) {
    status.textContent = message;
  }

  function readProgress() {
    let saved;
    try {
      saved = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error("Unable to read saved project exploration progress.", error);
      announce("Browser storage is unavailable. Project status will last only until this page is closed.");
      return new Set();
    }

    if (!saved) return new Set();

    const savedIds = saved.split(",");
    const validIds = savedIds.filter((projectId) => projectIds.includes(projectId));
    if (validIds.length !== savedIds.length) {
      console.warn("Ignoring invalid saved project exploration data.");
      announce("Some saved project status data was invalid and has been ignored.");
    }
    return new Set(validIds);
  }

  function saveProgress() {
    try {
      if (exploredProjects.size === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        const orderedIds = projectIds.filter((projectId) => exploredProjects.has(projectId));
        window.localStorage.setItem(storageKey, orderedIds.join(","));
      }
      return true;
    } catch (error) {
      console.error("Unable to save project exploration progress in this browser.", error);
      return false;
    }
  }

  function render() {
    const exploredCount = exploredProjects.size;
    const unexploredCount = projectIds.length - exploredCount;
    document.getElementById("project-count-all").textContent = String(projectIds.length);
    document.getElementById("project-count-explored").textContent = String(exploredCount);
    document.getElementById("project-count-unexplored").textContent = String(unexploredCount);

    filterButtons.forEach((button) => {
      const selected = button.dataset.projectFilter === activeFilter;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    cards.forEach((card) => {
      const projectId = card.dataset.project;
      const isExplored = exploredProjects.has(projectId);
      const markButton = card.querySelector("[data-project-mark]");
      const markLabel = markButton.querySelector(".project-explored-label");
      const title = card.querySelector("h3").textContent;

      card.dataset.state = isExplored ? "explored" : "unexplored";
      markButton.setAttribute("aria-pressed", String(isExplored));
      markButton.setAttribute("aria-label", `${isExplored ? "Mark project" : "Mark"} ${projectId}, ${title} ${isExplored ? "not explored" : "as explored"}`);
      markLabel.textContent = isExplored ? "Mark as not explored" : "Mark as explored";

      card.hidden = activeFilter === "explored"
        ? !isExplored
        : activeFilter === "unexplored" && isExplored;
    });
  }

  section.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-project-filter]");
    if (filterButton && section.contains(filterButton)) {
      activeFilter = filterButton.dataset.projectFilter;
      render();
      return;
    }

    const expandButton = event.target.closest("[data-project-expand]");
    if (expandButton && section.contains(expandButton)) {
      const isExpanded = expandButton.getAttribute("aria-expanded") === "true";
      const details = document.getElementById(expandButton.getAttribute("aria-controls"));
      expandButton.setAttribute("aria-expanded", String(!isExpanded));
      details.setAttribute("aria-hidden", String(isExpanded));
      details.classList.toggle("is-open", !isExpanded);
      expandButton.firstChild.textContent = isExpanded ? "More details " : "Hide details ";
      return;
    }

    const markButton = event.target.closest("[data-project-mark]");
    if (!markButton || !section.contains(markButton)) return;

    const projectId = markButton.dataset.projectMark;
    if (exploredProjects.has(projectId)) {
      exploredProjects.delete(projectId);
    } else {
      exploredProjects.add(projectId);
    }

    render();
    const isExplored = exploredProjects.has(projectId);
    const projectName = markButton.closest(".project-card").querySelector("h3").textContent;
    const action = `${projectName} marked ${isExplored ? "explored" : "not explored"}.`;
    announce(saveProgress()
      ? `${action} This personal status is saved only in this browser.`
      : `${action} Status updated for this visit, but could not be saved in this browser.`);
  });

  render();
})();
