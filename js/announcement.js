(() => {
  "use strict";

  const script = document.currentScript;

  if (!script || !document.body || !document.head) {
    return;
  }

  const siteRoot = new URL(
    script.dataset.siteRoot || "/Tandara/",
    window.location.origin
  );
  const commonRoot = new URL("../", script.src);
  const stylesheetUrl = new URL("css/announcement.css", commonRoot);
  stylesheetUrl.search = new URL(script.src).search;
  stylesheetUrl.searchParams.set("layout", "nova-2027");

  function loadStylesheet() {
    return new Promise((resolve) => {
      const existing = document.querySelector(
        "link[data-tandara-announcement-style]"
      );

      if (existing) {
        if (existing.dataset.loaded === "true") {
          resolve();
          return;
        }

        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", resolve, { once: true });
        return;
      }

      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylesheetUrl.href;
      link.dataset.tandaraAnnouncementStyle = "true";
      link.addEventListener(
        "load",
        () => {
          link.dataset.loaded = "true";
          resolve();
        },
        { once: true }
      );
      link.addEventListener("error", resolve, { once: true });
      document.head.appendChild(link);
    });
  }

  function localized(value, language) {
    if (typeof value === "string") {
      return value.trim();
    }

    if (value && typeof value === "object") {
      const selected = value[language] || (language === "de" ? value.en || value.hr : value.hr || value.en) || "";
      return typeof selected === "string" ? selected.trim() : "";
    }

    return "";
  }

  function parseBoundary(value) {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    if (
      typeof value !== "string" ||
      !/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
    ) {
      return Number.NaN;
    }

    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? timestamp : Number.NaN;
  }

  function isWithinSchedule(config) {
    const start = parseBoundary(config.startsAt);
    const end = parseBoundary(config.endsAt);

    if (
      Number.isNaN(start) ||
      Number.isNaN(end) ||
      (start !== null && end !== null && start >= end)
    ) {
      return false;
    }

    const now = Date.now();
    return (start === null || now >= start) && (end === null || now < end);
  }

  function readDismissal(id) {
    try {
      return window.sessionStorage.getItem(
        `tandara-announcement-dismissed:${id}`
      ) === "1";
    } catch (_error) {
      return false;
    }
  }

  function saveDismissal(id) {
    try {
      window.sessionStorage.setItem(
        `tandara-announcement-dismissed:${id}`,
        "1"
      );
    } catch (_error) {
      // The announcement remains dismissible for this page if storage is blocked.
    }
  }

  function safeImageUrl(path, version) {
    if (typeof path !== "string" || !path.trim()) {
      return null;
    }

    try {
      // Zajedničke slike (../tandara-common/...) uvijek se čitaju iz common repozitorija,
      // i za javnu i za privatnu stranicu.
      const shared = path.trim().startsWith("../tandara-common/");
      const url = shared
        ? new URL(path.trim(), commonRoot)
        : new URL(path, siteRoot);
      if (
        url.origin !== window.location.origin &&
        url.origin !== commonRoot.origin
      ) {
        return null;
      }

      if (typeof version === "string" && version.trim()) {
        url.searchParams.set("v", version.trim());
      }

      return url.href;
    } catch (_error) {
      return null;
    }
  }

  function safeLinkUrl(path) {
    if (typeof path !== "string" || !path.trim()) {
      return null;
    }

    try {
      const url = new URL(path, siteRoot);
      return url.protocol === "https:" || url.protocol === "http:"
        ? url.href
        : null;
    } catch (_error) {
      return null;
    }
  }

  function makeDialog(config, language) {
    const title =
      localized(config.title, language) ||
      (language === "de" ? "Mitteilung" : language === "en" ? "Announcement" : "Obavijest");
    const message = localized(config.message, language);
    const imageAlt = localized(config.imageAlt, language) || title;
    const imageUrl = safeImageUrl(localized(config.image, language), config.id);

    if (!imageUrl) {
      return null;
    }

    const dialog = document.createElement("dialog");
    dialog.className = "tandara-announcement";
    if (config.imageOnly === true) dialog.classList.add("tandara-announcement--image-only");
    dialog.setAttribute("aria-labelledby", "tandara-announcement-title");

    const panel = document.createElement("div");
    panel.className = "tandara-announcement__panel";

    const heading = document.createElement("h2");
    heading.className = "tandara-announcement__title";
    heading.id = "tandara-announcement-title";
    heading.textContent = title;

    const closeButton = document.createElement("button");
    closeButton.className = "tandara-announcement__close";
    closeButton.type = "button";
    closeButton.setAttribute(
      "aria-label",
      language === "de" ? "Mitteilung schließen" : language === "en" ? "Close announcement" : "Zatvori objavu"
    );
    closeButton.textContent = "×";

    const image = document.createElement("img");
    image.className = "tandara-announcement__image";
    image.src = imageUrl;
    image.alt = imageAlt;
    image.decoding = "async";
    image.fetchPriority = "high";
    image.addEventListener("error", () => {
      if (config.allowMissingImage === true && config.imageOnly !== true) {
        image.remove();
      } else {
        closeDialog(false);
      }
    });

    panel.append(closeButton, heading, image);

    if (message) {
      const paragraph = document.createElement("p");
      paragraph.className = "tandara-announcement__message";
      paragraph.textContent = message;
      panel.appendChild(paragraph);
    }

    const linkUrl = safeLinkUrl(config.link);
    const linkLabel = localized(config.linkLabel, language);

    if (linkUrl && linkLabel) {
      const link = document.createElement("a");
      link.className = "tandara-announcement__link";
      link.href = linkUrl;
      link.textContent = linkLabel;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      panel.appendChild(link);
    }

    dialog.appendChild(panel);

    let expiryTimer;
    function closeDialog(remember) {
      if (remember) saveDismissal(config.id);
      clearTimeout(expiryTimer);
      document.removeEventListener("visibilitychange", checkExpiry);
      window.removeEventListener("pageshow", checkExpiry);
      if (dialog.open) {
        if (typeof dialog.close === "function") {
          dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      }
      dialog.remove();
    }

    function dismiss() { closeDialog(true); }

    function checkExpiry() {
      clearTimeout(expiryTimer);
      const end = parseBoundary(config.endsAt);
      if (end === null || !Number.isFinite(end)) return;
      const remaining = end - Date.now();
      if (remaining <= 0) closeDialog(false);
      else expiryTimer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
    }
    document.addEventListener("visibilitychange", checkExpiry);
    window.addEventListener("pageshow", checkExpiry);
    checkExpiry();

    closeButton.addEventListener("click", dismiss);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      dismiss();
    });

    return dialog;
  }

  async function initialize() {
    await loadStylesheet();

    let config;
    try {
      const configUrl = new URL("objava.json", siteRoot);
      const response = await fetch(configUrl.href, {
        cache: "no-store",
        credentials: "same-origin"
      });

      if (!response.ok) {
        return;
      }

      const schedule = await response.json();
      const upcoming = Array.isArray(schedule?.upcoming) ? schedule.upcoming : [];
      const entries = [schedule, ...upcoming];
      // Recheck the schedule at the next start even if the previous card was dismissed.
      const now = Date.now();
      const next = Math.min(...entries.filter(item => item?.enabled === true)
        .map(item => parseBoundary(item.startsAt)).filter(time => time > now));
      if (Number.isFinite(next)) {
        const wake = () => {
          const delay = next - Date.now();
          if (delay > 0) {
            setTimeout(wake, Math.min(delay, 2147483647));
            return;
          }
          initialize();
        };
        setTimeout(wake, Math.min(next - now, 2147483647));
      }
      config = entries.find(item =>
        item?.enabled === true && isWithinSchedule(item)
      );
    } catch (_error) {
      return;
    }

    if (
      !config ||
      config.enabled !== true ||
      typeof config.id !== "string" ||
      !config.id.trim() ||
      !isWithinSchedule(config) ||
      readDismissal(config.id)
    ) {
      return;
    }

    const pageLanguage = window.TandaraLanguage?.get() || "hr";
    // Visitors whose browser is set to German see the German announcement on any page.
    const browserLanguages = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
    const language = String(browserLanguages[0] || "").toLowerCase().startsWith("de") ? "de" : pageLanguage;

    // Do not place a non-German announcement modal over the German navigation.
    // The current announcement has only HR/EN artwork and text; show it in DE
    // only after a complete German title, image and alternative text are supplied.
    if (
      language === "de" &&
      !(
        typeof config.title?.de === "string" && config.title.de.trim() &&
        typeof config.image?.de === "string" && config.image.de.trim() &&
        typeof config.imageAlt?.de === "string" && config.imageAlt.de.trim()
      )
    ) {
      return;
    }

    const dialog = makeDialog(config, language);
    if (!dialog) {
      return;
    }

    document.body.appendChild(dialog);

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  initialize();
})();
