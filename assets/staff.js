if (!window.devolStaffGridHandlerAdded) {
  window.devolStaffGridHandlerAdded = true;

  const desktop = window.matchMedia("(min-width: 992px)");
  const cardSelector =
    ".staff-multicolumn .staff-row .multicolumn-list__item";

  function getParts(card) {
    return {
      button: card.querySelector("button.title_arrow-wrapper"),
      summary: card.querySelector(".class-summary"),
      wrapper: card.querySelector(".accordion__content-wrapper"),
      content: card.querySelector(".accordion__content")
    };
  }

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

  function initialise() {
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
        wrapper.getBoundingClientRect().top + window.scrollY - 100;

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