if (!window.devolStaffGridHandlerAdded) {
  window.devolStaffGridHandlerAdded = true;

  const desktop = window.matchMedia("(min-width: 750px)");
  const desktopColumns = window.matchMedia("(min-width: 990px)");

  // staff container
  const cardSelector = ".staff-multicolumn .staff-row .multicolumn-list__item";

  // get card elements by query selector
    function getParts(card) {
    return {
      button: card.querySelector("button.title_arrow-wrapper"),
      summary: card.querySelector(".class-summary"),
      wrapper: card.querySelector(".accordion__content-wrapper"),
      content: card.querySelector(".accordion__content")
    };
  }

  // if biography is there, return if not create biography elements
  // A new div is created for each staff on page load taking biography information from html, and restructuring in grid row.
  function prepareBiography(card, content) {
    if (content.querySelector(":scope > .staff-grid-biography")) {
      return;
    }

    const biography = document.createElement("div");
    biography.className = "staff-grid-biography";

    while (content.firstChild) {
      biography.appendChild(content.firstChild);
    }

    const original = card.querySelector("img.standard__image");

    if (original) {
      const portrait = original.cloneNode(true);

      portrait.removeAttribute("id");
      portrait.removeAttribute("style");
      portrait.removeAttribute("width");
      portrait.removeAttribute("height");
      portrait.className = "staff-grid-portrait";

      portrait.alt = original.alt;
      portrait.loading = "lazy";
      portrait.sizes = "280px";

      content.appendChild(portrait);
    }

    content.appendChild(biography);
  }

  // set state of each card item (aria-expanded, active, open attributes)
  function setState(card, open) {
    const { button, summary, wrapper, content } = getParts(card);
    if (!button || !summary || !wrapper || !content) return;

    button.setAttribute("aria-expanded", String(open));
    button.classList.toggle("active", open);
    summary.classList.toggle("active", open);
    summary.toggleAttribute("open", open);

    wrapper.hidden = !open;
    content.inert = !open;
    content.style.removeProperty("max-height");
  }

  // reorganise Staff blocks so card are continuous per section
  function regroupStaff() {
    document
      .querySelectorAll(".staff-multicolumn .multicolumn-list")
      .forEach((list) => {
        const rows = Array.from(list.children).filter((element) =>
          element.classList.contains("staff-row")
        );

        if (!rows.length) return;

        // getting column number for desktop
        if (!list.dataset.staffDesktopColumns) {
          const originalColumns = parseInt(
            rows[0].style.getPropertyValue("--staff-columns"),
            10
          );

          if (!Number.isInteger(originalColumns) || originalColumns < 1) {
            return;
          }

          list.dataset.staffDesktopColumns = String(originalColumns);
        }

        const originalColumns = Number(list.dataset.staffDesktopColumns);

        const columns =
          desktop.matches && !desktopColumns.matches
            ? 2
            : originalColumns;

        const cards = rows.flatMap((row) =>
          Array.from(row.children).filter((element) =>
            element.classList.contains("multicolumn-list__item")
          )
        );

        if (!cards.length) return;

        const fragment = document.createDocumentFragment();

        for (let index = 0; index < cards.length; index += columns) {
          const row = rows[0].cloneNode(false);

          row.removeAttribute("id");
          row.classList.remove("first", "last");
          row.classList.add(index === 0 ? "first" : "last");
          row.style.setProperty("--staff-columns", String(columns));

          cards.slice(index, index + columns).forEach((card) => {
            row.appendChild(card);
          });

          fragment.appendChild(row);
        }

        rows[0].before(fragment);
        rows.forEach((row) => row.remove());
      });
  }

  function initialise() {
    regroupStaff();

    document.querySelectorAll(cardSelector).forEach((card) => {
      const { button, summary, wrapper, content } = getParts(card);
      if (!button || !summary || !wrapper || !content) return;

      prepareBiography(card, content);

      button.setAttribute("aria-expanded", "false");
      button.classList.remove("active");
      summary.classList.remove("active");
      summary.removeAttribute("open");
      content.style.removeProperty("max-height");
      content.inert = true;

      wrapper.hidden = desktop.matches;
    });
  }

  desktop.addEventListener("change", initialise);
  desktopColumns.addEventListener("change", initialise);
  document.addEventListener("click", function (event) {
    if (!desktop.matches) return;
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest(
      ".staff-multicolumn .staff-row button.title_arrow-wrapper"
    );

    if (!button) return;

    const card = button.closest(".multicolumn-list__item");
    const { wrapper, content } = getParts(card);
    if (!wrapper || !content) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const shouldOpen =
      button.getAttribute("aria-expanded") !== "true";

    document.querySelectorAll(cardSelector).forEach((item) => {
      setState(item, false);
    });

    if (!shouldOpen) return;

    prepareBiography(card, content);
    setState(card, true);

    requestAnimationFrame(() => {
      if (!desktop.matches || wrapper.hidden) return;

      const top =
        wrapper.getBoundingClientRect().top + window.scrollY - 150;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth"
      });
    });
  }, true);

  desktop.addEventListener("change", initialise);
  document.addEventListener("shopify:section:load", initialise);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialise);
  } else {
    initialise();
  }
}