(() => {
  const challenge = document.getElementById("challenge");
  if (!challenge) return;

  const storageKey = "svrec-7-day-aws-starter-challenge-v1";
  const days = Array.from(challenge.querySelectorAll(".challenge-day-card"));
  const dayIds = days.map((day) => day.dataset.day);
  const progressCount = document.getElementById("challenge-progress-count");
  const progressPercent = document.getElementById("challenge-progress-percent");
  const progressRing = document.getElementById("challenge-progress-ring");
  const ringValue = document.getElementById("challenge-ring-value");
  const progressFill = document.getElementById("challenge-progress-fill");
  const successMessage = document.getElementById("challenge-success");
  const status = document.getElementById("challenge-status");
  const completedDays = readProgress();

  function announce(message) {
    status.textContent = message;
  }

  function readProgress() {
    let saved;
    try {
      saved = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error("Unable to read saved challenge progress.", error);
      announce("Browser storage is unavailable. Progress will be kept only until this page is closed.");
      return new Set();
    }

    if (!saved) return new Set();

    const savedIds = saved.split(",");
    const validIds = savedIds.filter((dayId) => dayIds.includes(dayId));
    if (validIds.length !== savedIds.length) {
      console.warn("Ignoring invalid saved challenge days.");
      announce("Some saved challenge data was invalid and has been ignored.");
    }
    return new Set(validIds);
  }

  function saveProgress() {
    try {
      if (completedDays.size === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        const orderedDays = dayIds.filter((dayId) => completedDays.has(dayId));
        window.localStorage.setItem(storageKey, orderedDays.join(","));
      }
      return true;
    } catch (error) {
      console.error("Unable to save challenge progress in this browser.", error);
      return false;
    }
  }

  function render() {
    const completedCount = completedDays.size;
    const percentage = Math.round((completedCount / dayIds.length) * 100);
    const progressLabel = `${completedCount} of ${dayIds.length} days complete`;
    const nextDay = dayIds.find((dayId) => !completedDays.has(dayId)) || null;

    progressCount.textContent = progressLabel;
    progressPercent.textContent = `${percentage}% complete`;
    progressRing.setAttribute("aria-valuenow", String(percentage));
    progressRing.setAttribute("aria-valuetext", `${progressLabel}, ${percentage} percent`);
    progressRing.style.setProperty("--challenge-progress", `${percentage}%`);
    ringValue.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;
    successMessage.hidden = completedCount !== dayIds.length;

    days.forEach((day) => {
      const dayId = day.dataset.day;
      const isComplete = completedDays.has(dayId);
      const button = day.querySelector(".challenge-day-button");

      day.dataset.state = isComplete ? "complete" : dayId === nextDay ? "active" : "upcoming";
      day.querySelector(".challenge-next-label").hidden = dayId !== nextDay;
      day.querySelector(".challenge-day-complete-label").hidden = !isComplete;
      button.setAttribute("aria-pressed", String(isComplete));
      button.setAttribute("aria-label", `Mark day ${dayId} ${isComplete ? "incomplete" : "complete"}`);
      button.querySelector(".challenge-day-button-label").textContent = isComplete ? "Mark day incomplete" : "Mark day complete";
    });
  }

  challenge.querySelector("#challenge-days").addEventListener("click", (event) => {
    const button = event.target.closest("[data-complete-day]");
    if (!button) return;

    const dayId = button.dataset.completeDay;
    if (completedDays.has(dayId)) {
      completedDays.delete(dayId);
    } else {
      completedDays.add(dayId);
    }

    render();
    const saved = saveProgress();
    const dayAction = completedDays.has(dayId) ? `Day ${dayId} marked complete.` : `Day ${dayId} marked incomplete.`;
    announce(saved
      ? `${dayAction} Progress saved on this device.`
      : `${dayAction} Progress updated for this visit, but could not be saved in this browser.`);
  });

  document.getElementById("challenge-reset").addEventListener("click", () => {
    if (!window.confirm("Reset all saved 7-Day Starter Challenge progress? This cannot be undone.")) return;
    completedDays.clear();
    render();
    announce(saveProgress()
      ? "Challenge progress reset and saved on this device."
      : "Challenge progress reset for this visit, but could not be saved in this browser.");
  });

  render();
})();