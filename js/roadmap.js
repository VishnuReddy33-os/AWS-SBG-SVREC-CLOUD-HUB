(() => {
  const roadmap = document.getElementById("roadmap");
  if (!roadmap) return;

  const storageKey = "svrec-cloud-learning-path-completed-v1";
  const stages = Array.from(roadmap.querySelectorAll(".roadmap-stage"));
  const stageIds = stages.map((stage) => stage.dataset.stage);
  const progressText = document.getElementById("roadmap-progress-text");
  const progressBar = document.getElementById("roadmap-progressbar");
  const progressFill = document.getElementById("roadmap-progress-fill");
  const status = document.getElementById("roadmap-status");
  const completedStages = readProgress();
  let expandedStage = stageIds.find((stageId) => !completedStages.has(stageId)) || null;

  function announce(message) {
    status.textContent = message;
  }

  function readProgress() {
    let saved;
    try {
      saved = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error("Unable to read saved learning path progress.", error);
      announce("Browser storage is unavailable. Progress will be kept only until this page is closed.");
      return new Set();
    }

    if (!saved) return new Set();

    const savedIds = saved.split(",");
    const validIds = savedIds.filter((stageId) => stageIds.includes(stageId));
    if (validIds.length !== savedIds.length) {
      console.warn("Ignoring invalid saved learning path stages.");
      announce("Some saved stage data was invalid and has been ignored.");
    }
    return new Set(validIds);
  }

  function saveProgress() {
    try {
      if (completedStages.size === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        const orderedStages = stageIds.filter((stageId) => completedStages.has(stageId));
        window.localStorage.setItem(storageKey, orderedStages.join(","));
      }
      return true;
    } catch (error) {
      console.error("Unable to save learning path progress in this browser.", error);
      return false;
    }
  }

  function render() {
    const nextStage = stageIds.find((stageId) => !completedStages.has(stageId)) || null;
    const completedCount = completedStages.size;
    const progressLabel = `${completedCount} of ${stageIds.length} stages completed`;

    progressText.textContent = progressLabel;
    progressBar.setAttribute("aria-valuenow", String(completedCount));
    progressBar.setAttribute("aria-valuetext", progressLabel);
    progressFill.style.width = `${(completedCount / stageIds.length) * 100}%`;

    stages.forEach((stage) => {
      const stageId = stage.dataset.stage;
      const isComplete = completedStages.has(stageId);
      const isExpanded = expandedStage === stageId;
      const isNext = nextStage === stageId;
      const toggle = stage.querySelector(".roadmap-stage-toggle");
      const panel = stage.querySelector(".roadmap-panel");
      const completeButton = stage.querySelector(".roadmap-complete");

      stage.dataset.state = isComplete ? "complete" : isNext ? "active" : "upcoming";
      toggle.setAttribute("aria-expanded", String(isExpanded));
      panel.setAttribute("aria-hidden", String(!isExpanded));
      panel.classList.toggle("is-open", isExpanded);
      stage.querySelector(".roadmap-next-label").hidden = !isNext;
      completeButton.setAttribute("aria-pressed", String(isComplete));
      completeButton.setAttribute(
        "aria-label",
        `Mark stage ${stageId}, ${stage.querySelector(".roadmap-stage-title").textContent} ${isComplete ? "incomplete" : "complete"}`
      );
      completeButton.querySelector(".roadmap-complete-label").textContent = isComplete ? "Completed" : "Mark complete";
    });
  }

  roadmap.addEventListener("click", (event) => {
    const toggle = event.target.closest(".roadmap-stage-toggle");
    if (toggle && roadmap.contains(toggle)) {
      const stageId = toggle.closest(".roadmap-stage").dataset.stage;
      expandedStage = expandedStage === stageId ? null : stageId;
      render();
      return;
    }

    const completeButton = event.target.closest("[data-complete-stage]");
    if (!completeButton || !roadmap.contains(completeButton)) return;

    const stageId = completeButton.dataset.completeStage;
    if (completedStages.has(stageId)) {
      completedStages.delete(stageId);
    } else {
      completedStages.add(stageId);
    }
    expandedStage = stageIds.find((id) => !completedStages.has(id)) || null;
    render();
    const saved = saveProgress();
    announce(saved
      ? `${completedStages.has(stageId) ? "Stage marked complete." : "Stage marked incomplete."} Progress saved on this device.`
      : "Progress updated for this visit, but could not be saved in this browser.");
  });

  document.getElementById("roadmap-reset").addEventListener("click", () => {
    if (!window.confirm("Reset all saved AWS learning path progress? This cannot be undone.")) return;
    completedStages.clear();
    expandedStage = stageIds[0] || null;
    render();
    announce(saveProgress()
      ? "Learning path progress reset and saved on this device."
      : "Learning path progress reset for this visit, but could not be saved in this browser.");
  });

  render();

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    roadmap.querySelector(".roadmap-list").classList.add("is-in-view");
    stages.forEach((stage) => stage.classList.add("is-visible"));
    return;
  }

  roadmap.classList.add("roadmap-motion-ready");
  const timelineObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    roadmap.querySelector(".roadmap-list").classList.add("is-in-view");
    observer.disconnect();
  }, { threshold: 0.12 });
  timelineObserver.observe(roadmap);

  const stageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  stages.forEach((stage) => stageObserver.observe(stage));
})();