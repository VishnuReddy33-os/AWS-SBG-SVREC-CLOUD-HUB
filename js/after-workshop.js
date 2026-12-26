(() => {
  const section = document.getElementById("after-workshop");
  const stepsList = section && section.querySelector(".action-steps");
  if (!section || !stepsList) return;

  const steps = Array.from(stepsList.querySelectorAll(".action-step"));
  const reducedMotion = window.matchMedia
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) return;

  section.classList.add("action-reveal-ready");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.18 });

  observer.observe(stepsList);
  steps.forEach((step) => observer.observe(step));
})();
