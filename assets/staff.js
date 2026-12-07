if (!window.devolStaffClickHandlerAdded) {
  window.devolStaffClickHandlerAdded = true;

  const desktop = window.matchMedia("(min-width: 990px)");
  let panelCount = 0;

  function closeStaffDetails() {
    document
      .querySelectorAll(".staff-multicolumn .staff-row-details")
      .forEach((panel) => {
        panel.hidden = true;
        panel.replaceChildren();
        delete panel.dataset.activeCard;
      });

    document
      .querySelectorAll(
        ".staff-multicolumn button[data-staff-original-controls]"
      )
      .forEach((button) => {
        button.setAttribute(
          "aria-controls",
          button.dataset.staffOriginalControls
        );
        button.setAttribute("aria-expanded", "false");
        button.classList.remove("active");

        delete button.dataset.staffOriginalControls;
      });
  }

  document.addEventListener("click", function (event) {
    if (!desktop.matches) return;
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest(
      ".staff-multicolumn .staff-row button.title_arrow-wrapper"
    );
    if (!button) return;

    const card = button.closest(".multicolumn-list__item");
    const row = card?.closest(".staff-row");
    const source = card?.querySelector(".accordion__content");

    if (!row || !source) return;

    // Prevent the general accordion handler running on desktop.
    event.preventDefault();
    event.stopImmediatePropagation();

    let panel = row.querySelector(":scope > .staff-row-details");

    const wasOpen =
      panel &&
      !panel.hidden &&
      panel.dataset.activeCard === card.id;

    closeStaffDetails();

    if (wasOpen) return;

    if (!panel) {
      panel = document.createElement("div");
      panel.id = `StaffRowDetails-${++panelCount}`;
      panel.className = "staff-row-details rte";
      panel.setAttribute("role", "region");
      panel.hidden = true;
      row.appendChild(panel);
    }

    button.dataset.staffOriginalControls =
      button.getAttribute("aria-controls") || source.id;

    button.setAttribute("aria-controls", panel.id);
    button.setAttribute("aria-expanded", "true");
    button.classList.add("active");

    // Use the biography already rendered by Liquid.
    panel.innerHTML = source.innerHTML;

    // Avoid duplicating IDs from the original biography.
    panel.querySelectorAll("[id]").forEach((element) => {
      element.removeAttribute("id");
    });

    const summary = button.closest(".class-summary");

    if (summary?.id) {
      panel.setAttribute("aria-labelledby", summary.id);
    } else {
      panel.removeAttribute("aria-labelledby");
    }

    panel.dataset.activeCard = card.id;
    panel.hidden = false;
  }, true);

  desktop.addEventListener("change", closeStaffDetails);
}