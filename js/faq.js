(() => {
  const buttons = Array.from(document.querySelectorAll(".faq-question"));

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      if (!panel) {
        console.error("Unable to find the FAQ answer panel.", button);
        return;
      }

      const isExpanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isExpanded));
      panel.setAttribute("aria-hidden", String(isExpanded));
      panel.classList.toggle("is-open", !isExpanded);
      button.querySelector(".faq-toggle-icon").textContent = isExpanded ? "+" : "−";
    });
  });
})();
