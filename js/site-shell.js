/* =========================================================
   TANDARA — SITE SHELL

   Zajednički loader lijevog stupca za:
   - index HR / EN
   - glavne podstranice
   - glavne rodoslovne grane HR / EN

   OVA DATOTEKA POSTAVLJA:
   - HR zastavu
   - HOME
   - EN zastavu
   - DE zastavu
   - naslov
   - glavni izbornik
   - AUTOR / AUTHOR / AUTOR
   - fotografiju autora
   - Jure / Tandara
   - FlagCounter
   - pokreće zajedničku objavu iz zasebnog modula

   OVA DATOTEKA NE SADRŽI:
   - početno obiteljsko stablo
   - hotspotove
   - rodoslovne podatke
   - dijagrame
   - print
   - izgled i ponašanje modalne objave
   - posebne zakrpe pojedinih grana
   ========================================================= */

(() => {
  "use strict";

  /*
   * TANDARA LANGUAGE AUTHORITY
   * Jedini izvor jezika za sve zajedničke module.
   */
  const languageCode = value => {
    const normalized = String(value || "").trim().toLowerCase();
    if (normalized.startsWith("de")) return "de";
    if (normalized.startsWith("en")) return "en";
    if (normalized.startsWith("hr")) return "hr";
    return null;
  };

  const pathFile = window.location.pathname.split("/").pop() || "index.html";
  const pathMatch = pathFile.match(/(?:^|[-_])(de|en|hr)(?=\.html$|$)/i);
  const resolvedLanguage =
    languageCode(pathMatch?.[1]) ||
    languageCode(document.documentElement.getAttribute("lang")) ||
    languageCode(document.body?.dataset.lang) ||
    "hr";

  const translations = Object.freeze({
    home: Object.freeze({ hr: "Početna", en: "Home", de: "Startseite" }),
    author: Object.freeze({ hr: "Autor", en: "Author", de: "Autor" }),
    genealogy: Object.freeze({ hr: "Rodoslovlje", en: "Genealogy", de: "Genealogie" }),
    origin: Object.freeze({ hr: "Podrijetlo", en: "Origin", de: "Herkunft" }),
    contacts: Object.freeze({ hr: "Kontakti", en: "Contacts", de: "Kontakt" }),
    privacy: Object.freeze({ hr: "Privatnost", en: "Privacy", de: "Datenschutz" }),
    messages: Object.freeze({ hr: "Knjiga poruka", en: "Visitors' messages", de: "Gästebuch" }),
    language: Object.freeze({ hr: "Jezik", en: "Language", de: "Sprache" })
  });

  const pageLinks = Object.freeze({
    index: Object.freeze({ hr: "index.html", en: "index-en.html", de: "index-de.html" }),
    jurina: Object.freeze({ hr: "jurinagrana.html", en: "jurinagrana-en.html", de: "jurinagrana-de.html" }),
    petrova: Object.freeze({ hr: "petrovagrana.html", en: "petrovagrana-en.html", de: "petrovagrana-de.html" }),
    antina: Object.freeze({ hr: "antinagrana.html", en: "antinagrana-en.html", de: "antinagrana-de.html" }),
    matina: Object.freeze({ hr: "matinagrana.html", en: "matinagrana-en.html", de: "matinagrana-de.html" }),
    autor: Object.freeze({ hr: "autor-hr.html", en: "autor-en.html", de: "autor-de.html" }),
    podrijetlo: Object.freeze({ hr: "podrijetlo-hr.html", en: "podrijetlo-en.html", de: "podrijetlo-de.html" }),
    rodoslovlje: Object.freeze({ hr: "rodoslovlje-hr.html", en: "rodoslovlje-en.html", de: "rodoslovlje-de.html" }),
    migracije: Object.freeze({ hr: "migracije-hr.html", en: "migracije-en.html", de: "migracije-de.html" }),
    zanimljivosti: Object.freeze({ hr: "zanimljivosti.html", en: "zanimljivosti-en.html", de: "zanimljivosti-de.html" }),
    kontakti: Object.freeze({ hr: "kontakti.html", en: "contacts.html", de: "kontakti-de.html" }),
    "knjiga-poruka": Object.freeze({ hr: "knjiga-poruka.html", en: "visitors-messages.html", de: "knjiga-poruka-de.html" }),
    privatnost: Object.freeze({ hr: "privatnost.html", en: "privacy.html", de: "privatnost-de.html" })
  });

  const pageInfoByFile = Object.freeze(Object.fromEntries(
    Object.entries(pageLinks).flatMap(([key, variants]) =>
      Object.entries(variants).map(([lang, file]) => [file, Object.freeze({
        key, lang, hr: variants.hr, en: variants.en, de: variants.de
      })])
    )
  ));
  const pageInfo = file => pageInfoByFile[String(file || "").split("/").pop()] || null;

  document.documentElement.setAttribute("lang", resolvedLanguage);
  // Keep every page in its source language: block Google Translate / Chrome auto-translation.
  document.documentElement.setAttribute("translate", "no");
  document.documentElement.classList.add("notranslate");
  if (!document.querySelector('meta[name="google"][content="notranslate"]')) {
    const noTranslateMeta = document.createElement("meta");
    noTranslateMeta.name = "google";
    noTranslateMeta.content = "notranslate";
    document.head.appendChild(noTranslateMeta);
  }
  if (document.body) {
    document.body.setAttribute("translate", "no");
    document.body.classList.add("notranslate");
    document.body.dataset.lang = resolvedLanguage;
    document.body.classList.remove("hr", "en", "de");
    document.body.classList.add(resolvedLanguage);
  }

  const languageAuthority = Object.freeze({
    current: resolvedLanguage,
    get: () => resolvedLanguage,
    is: code => resolvedLanguage === languageCode(code),
    text: values => values?.[resolvedLanguage] ?? values?.hr ?? "",
    translations,
    pages: pageLinks,
    pageInfo,
    page: (key, language = resolvedLanguage) => pageLinks[key]?.[languageCode(language)] || null
  });

  try {
    Object.defineProperty(window, "TandaraLanguage", {
      value: languageAuthority,
      configurable: false,
      enumerable: true,
      writable: false
    });
  } catch (_) {
    // Keep the already established authority if the property exists.
  }

  // Protect the language attributes without observing or rewriting body classes.
  if (document.documentElement && typeof MutationObserver === "function") {
    const enforceLanguage = () => {
      if (document.documentElement.getAttribute("lang") !== resolvedLanguage) {
        document.documentElement.setAttribute("lang", resolvedLanguage);
      }
      if (document.body && document.body.dataset.lang !== resolvedLanguage) {
        document.body.dataset.lang = resolvedLanguage;
      }
    };
    const languageGuard = new MutationObserver(enforceLanguage);
    languageGuard.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
      subtree: false
    });
    if (document.body) {
      languageGuard.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-lang"],
        subtree: false
      });
    }
  }

  /* =======================================================
     OSNOVNI ELEMENTI
     ======================================================= */

  const script =
    document.currentScript;

  const body =
    document.body;

  const isGermanPage = resolvedLanguage === "de";

  if (
    !script ||
    !body
  ) {
    return;
  }


  // Owner-confirmed deceased portraits, 2026-10-19. Only these three IDs are changed.
  (() => {
    // HR/EN memorial corrections must not overwrite German page content.
    if (isGermanPage) return;

    const records = [
      ['4.1.1.4.5-K1', 'Dragica Nikolina', 'Dragica Nikolina', '1937', '2015', 'matinagrana/dragicanikolina.jpg'],
      ['3.1.1.1.4.1.1-SP-1', 'Marija rođ. Lukić', 'Marija née Lukić', '1939', '2021', 'antinagrana/marijanikolina.jpg'],
      ['3.1.2.3.2.2-SP-1', 'Danica rođ. Malenica', 'Danica née Malenica', '1935', '2016', 'antinagrana/danicamatina.jpg']
    ];
    const en = resolvedLanguage === "en";
    const dataEl = document.getElementById('diagramData');
    const data = dataEl ? JSON.parse(dataEl.textContent) : null;
    for (const [code, hr, english, birth, death, file] of records) {
      const name = en ? english : hr;
      const src = 'https://tandarajure-crypto.github.io/tandara-common/slike/' + file;
      const dates = en ? `(${birth}–${death})` : `(${birth}.–${death}.)`;
      if (data) {
        for (const group of [data.nodes, data.primary]) {
          const person = group && group[code];
          if (!person) continue;
          const wasProtected = person.protected;
          Object.assign(person, {label:hr, labelEn:english, birth, death, protected:false,
            photo:src, photoEn:src, photoAlt:hr, photoAltEn:english,
            photoCaption:hr, photoCaptionEn:english,
            photos:[{src, caption:name, alt:name}]});
          if (wasProtected) {
            person.detail = `${hr} (${birth}.–${death}.)`;
            person.detailEn = `${english} (${birth}–${death})`;
          }
        }
        continue;
      }
      const entry = [...document.querySelectorAll('span[data-person-code]')].find(el => el.dataset.personCode === code);
      if (!entry) continue;
      const strong = document.createElement('strong'); strong.textContent = code;
      const life = document.createElement('span'); life.className = 'life-date'; life.textContent = dates;
      entry.replaceChildren(strong, document.createTextNode(' ' + name + ' '), life);
      const list = entry.closest('.family-code-list') || entry.closest('p');
      if (!list) continue;
      // Correct the existing family paragraph without copying any other family data.
      const paragraph = list.previousElementSibling;
      if (paragraph && paragraph.tagName === 'P') {
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          let value = walker.currentNode.textContent;
          if (code === '3.1.1.1.4.1.1-SP-1') value = value.replace(/Marija (?:rođ\. |née )?(?:Lekić|Lukić)/g, name);
          if (code === '3.1.2.3.2.2-SP-1') value = value.replace(/Danica Malenica \((?:godine nisu poznate|years unknown)\)/g, name + ' ' + dates);
          if (code === '4.1.1.4.5-K1') value = value.replace(/Dragica \(1937\.?[–-]\)/g, name + ' ' + dates);
          walker.currentNode.textContent = value;
        }
      }
            // Marijina slika je ručno u antinagrana.html, pod njezinim naslovom.
      if (code === '3.1.1.1.4.1.1-SP-1') continue;
      if (document.querySelector(`[data-memorial-code="${code}"]`)) continue;
      const gallery = document.createElement('div'); gallery.className = 'person-photo-gallery'; gallery.dataset.memorialCode = code;
      const figure = document.createElement('figure'); figure.className = 'person-photo'; figure.dataset.personCode = code;
      const a = document.createElement('a'); a.href = src; a.target = '_blank'; a.rel = 'noopener noreferrer';
      const img = document.createElement('img'); img.src = src; img.alt = name; img.loading = 'lazy'; img.decoding = 'async';
      const caption = document.createElement('figcaption'); caption.textContent = name + ' ' + dates;
      a.append(img); figure.append(a, caption); gallery.append(figure); list.after(gallery);
    }
    // The shared grave belongs to Nikola's record; Marija's record now has her portrait.
    for (const figure of document.querySelectorAll('figure[data-person-codes]')) {
      const codes = figure.dataset.personCodes.split(/\s+/);
      if (codes.includes('3.1.1.1.4.1.1-SP-1') && codes.includes('3.1.1.1.4.1.1')) {
        figure.dataset.personCodes = codes.filter(code => code !== '3.1.1.1.4.1.1-SP-1').join(' ');
        const cap = figure.querySelector('figcaption');
        if (cap) cap.textContent = cap.textContent.replace(/Marija (?:Lekić|Lukić)/g, 'Marija Lukić');
        const img = figure.querySelector('img');
        if (img) img.alt = img.alt.replace(/Marija (?:Lekić|Lukić)/g, 'Marija Lukić');
      }
    }
    if (dataEl) {
      if (data.meta) data.meta.protectedCount = Object.values(data.nodes || {}).filter(n => n.protected).length;
      dataEl.textContent = JSON.stringify(data);
    }
  })();

  // Attach Snježana's portrait wherever her existing, visible record is present.
  function placeSnjezanaPortrait() {
    // These living family portraits are for the private archive only.
    if (location.hostname === 'tandarajure-crypto.github.io' && location.pathname.startsWith('/Tandara/')) return;
    const code = '3.3.1.1.3.1.3-K1';
    const caption = 'Snježana marijanova';
    const src = 'https://tandarajure-crypto.github.io/tandara-common/slike/antinagrana/snjezana.jpg';
    const visibleName = value => /snje[zž]ana/i.test(String(value || ''));
    const dataEl = document.getElementById('diagramData');
    if (dataEl) {
      const data = JSON.parse(dataEl.textContent);
      for (const group of [data.nodes, data.primary]) {
        const person = group && group[code];
        if (!person || person.protected || !visibleName(person.label)) continue;
        const photos = Array.isArray(person.photos) ? person.photos.slice() : [];
        if (!photos.length && person.photo && person.photo !== src) {
          photos.push({src:person.photo, alt:person.photoAlt || person.label, caption:person.photoCaption || person.label});
        }
        const existing = photos.find(photo => photo.src === src);
        if (existing) Object.assign(existing, {alt:caption, caption});
        else photos.push({src, alt:caption, caption});
        Object.assign(person, {photo:src, photoEn:src, photoAlt:caption, photoAltEn:caption,
          photoCaption:caption, photoCaptionEn:caption, photos});
      }
      dataEl.textContent = JSON.stringify(data);
      return;
    }
    const entry = [...document.querySelectorAll('span[data-person-code], h3[data-person-code]')]
      .find(el => el.dataset.personCode === code && visibleName(el.textContent));
    if (!entry) return;
    let figure = document.querySelector('figure[data-person-code="' + code + '"]');
    if (!figure) {
      const anchor = entry.closest('.family-code-list') || entry.closest('p') || entry;
      const gallery = document.createElement('div');
      gallery.className = 'person-photo-gallery';
      figure = document.createElement('figure');
      figure.className = 'person-photo';
      figure.dataset.personCode = code;
      gallery.append(figure);
      anchor.after(gallery);
    }
    const link = document.createElement('a');
    link.href = src; link.target = '_blank'; link.rel = 'noopener noreferrer';
    const img = document.createElement('img');
    img.src = src; img.alt = caption; img.loading = 'lazy'; img.decoding = 'async';
    const label = document.createElement('figcaption');
    label.textContent = caption;
    link.append(img); figure.replaceChildren(link, label);
  }

  // Attach Silvana's portrait wherever her existing, visible record is present.
  function placeSilvanaPortrait() {
    // These living family portraits are for the private archive only.
    if (location.hostname === 'tandarajure-crypto.github.io' && location.pathname.startsWith('/Tandara/')) return;
    const code = '2.3.4.1.3.1.4-K1';
    const caption = 'Silvana Marijanova';
    const src = 'https://tandarajure-crypto.github.io/tandara-common/slike/petrovagrana/silvana.jpg';
    const visibleName = value => /silvana/i.test(String(value || ''));
    const dataEl = document.getElementById('diagramData');
    if (dataEl) {
      const data = JSON.parse(dataEl.textContent);
      for (const group of [data.nodes, data.primary]) {
        const person = group && group[code];
        if (!person || person.protected || !visibleName(person.label)) continue;
        const photos = Array.isArray(person.photos) ? person.photos.slice() : [];
        if (!photos.length && person.photo && person.photo !== src) {
          photos.push({src:person.photo, alt:person.photoAlt || person.label, caption:person.photoCaption || person.label});
        }
        const existing = photos.find(photo => photo.src === src);
        if (existing) Object.assign(existing, {alt:caption, caption});
        else photos.push({src, alt:caption, caption});
        Object.assign(person, {photo:src, photoEn:src, photoAlt:caption, photoAltEn:caption,
          photoCaption:caption, photoCaptionEn:caption, photos});
      }
      dataEl.textContent = JSON.stringify(data);
      return;
    }
    const entry = [...document.querySelectorAll('span[data-person-code], h3[data-person-code]')]
      .find(el => el.dataset.personCode === code && visibleName(el.textContent));
    if (!entry) return;
    let figure = document.querySelector('figure[data-person-code="' + code + '"]');
    if (!figure) {
      const anchor = entry.closest('.family-code-list') || entry.closest('p') || entry;
      const gallery = document.createElement('div');
      gallery.className = 'person-photo-gallery';
      figure = document.createElement('figure');
      figure.className = 'person-photo';
      figure.dataset.personCode = code;
      gallery.append(figure);
      anchor.after(gallery);
    }
    const link = document.createElement('a');
    link.href = src; link.target = '_blank'; link.rel = 'noopener noreferrer';
    const img = document.createElement('img');
    img.src = src; img.alt = caption; img.loading = 'lazy'; img.decoding = 'async';
    const label = document.createElement('figcaption');
    label.textContent = caption;
    link.append(img); figure.replaceChildren(link, label);
  }


  // Owner-confirmed lifespan for Milenka née Budimir.
  function updateMilenkaDates() {
    const code = '2.3.4.1.3.1.4-SP-1';
    const en = resolvedLanguage === "en";
    const name = en ? 'Milenka née Budimir' : 'Milenka rođ. Budimir';
    const dates = en ? '(1946–1993)' : '(1946.–1993.)';
    const replaceDates = (text, english) => String(text || '').replace(
      /Milenka\s+(?:(?:rođ\.|née)\s+)?Budimir(?:\s*\([^)]*\))?/g,
      (english ? 'Milenka née Budimir (1946–1993)' : 'Milenka rođ. Budimir (1946.–1993.)')
    );
    const dataEl = document.getElementById('diagramData');
    if (dataEl) {
      const data = JSON.parse(dataEl.textContent);
      for (const group of [data.nodes, data.primary]) {
        if (!group) continue;
        const person = group[code];
        if (person) {
          const wasProtected = person.protected;
          Object.assign(person, {label:'Milenka rođ. Budimir', labelEn:'Milenka née Budimir',
            birth:'1946', death:'1993', protected:false});
          if (wasProtected) {
            person.detail = 'Milenka rođ. Budimir (1946.–1993.)';
            person.detailEn = 'Milenka née Budimir (1946–1993)';
          }
        }
        for (const record of Object.values(group)) {
          for (const key of ['detail', 'detailEn']) {
            if (record[key]) record[key] = replaceDates(record[key], key === 'detailEn');
          }
        }
      }
      if (data.meta) data.meta.protectedCount = Object.values(data.nodes || {}).filter(p => p.protected).length;
      dataEl.textContent = JSON.stringify(data);
      return;
    }
    for (const entry of document.querySelectorAll('span[data-person-code], h3[data-person-code]')) {
      if (entry.dataset.personCode !== code) continue;
      const strong = document.createElement('strong'); strong.textContent = code;
      const life = document.createElement('span'); life.className = 'life-date'; life.textContent = dates;
      entry.replaceChildren(strong, document.createTextNode(' ' + name + ' '), life);
    }
    for (const element of document.querySelectorAll('p, h3, figcaption')) {
      // Code-bearing records already have a separate lifespan element.
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest('span[data-person-code], h3[data-person-code]')) continue;
        node.textContent = replaceDates(node.textContent, en);
      }
    }
  }


  // Additional photographs of Nediljko and his son, attached only to visible records.
  function placeNediljkoFamilyPhotos() {
    // These living family portraits are for the private archive only.
    if (location.hostname === 'tandarajure-crypto.github.io' && location.pathname.startsWith('/Tandara/')) return;
    const base = 'https://tandarajure-crypto.github.io/tandara-common/slike/petrovagrana/';
    const records = [
      {code:'2.3.4.1.3.1.3.1', name:'Nediljko Milanov', caption:'Nediljko i Vesna', file:'nediljko.jpg', original:'nediljkomilanov62.jpg'},
      {code:'2.3.4.1.3.1.3.1.1', name:'Milan Nediljkov', caption:'Milan Nediljkov', file:'nediljko2.jpg'}
    ];
    const dataEl = document.getElementById('diagramData');
    if (dataEl) {
      const data = JSON.parse(dataEl.textContent);
      for (const r of records) for (const group of [data.nodes, data.primary]) {
        const person = group && group[r.code];
        if (!person || person.protected || !String(person.label).includes(r.name.split(' ')[0])) continue;
        const photos = Array.isArray(person.photos) ? person.photos.slice() : [];
        if (!photos.length && (person.photo || r.original)) photos.push({
          src:person.photo || base + r.original,
          caption:person.photoCaption || r.name, alt:person.photoAlt || r.name
        });
        const src = base + r.file;
        const existing = photos.find(p => p.src === src);
        if (existing) Object.assign(existing, {caption:r.caption, alt:r.caption});
        else photos.push({src, caption:r.caption, alt:r.caption});
        person.photos = photos;
        if (!person.photo) Object.assign(person, {photo:photos[0].src, photoEn:photos[0].src,
          photoCaption:photos[0].caption, photoCaptionEn:photos[0].caption,
          photoAlt:photos[0].alt, photoAltEn:photos[0].alt});
      }
      dataEl.textContent = JSON.stringify(data);
      return;
    }
    for (const r of records) {
      const entries = [...document.querySelectorAll('[data-person-code]')]
        .filter(el => el.dataset.personCode === r.code && el.textContent.includes(r.name.split(' ')[0]));
      let heading = entries.find(el => /^H[234]$/.test(el.tagName));
      const entry = entries.find(el => el.matches('span, p'));
      if (!heading && !entry) continue;
      if (!heading) {
        const anchor = entry.closest('.family-code-list') || entry.closest('p') || entry;
        heading = document.createElement('h3');
        heading.dataset.personCode = r.code;
        heading.textContent = r.code + '. ' + r.name;
        anchor.after(heading);
      }
      let gallery;
      for (let el = heading.nextElementSibling; el && !/^H[234]$/.test(el.tagName); el = el.nextElementSibling) {
        if (el.classList.contains('person-photo-gallery')) { gallery = el; break; }
      }
      if (!gallery) {
        gallery = document.createElement('div');
        gallery.className = 'person-photo-gallery';
        heading.after(gallery);
      }
      if (r.original) {
        gallery.style.display = 'flex'; gallery.style.flexWrap = 'wrap';
        gallery.style.gap = '16px'; gallery.style.alignItems = 'flex-start';
      }
      const src = base + r.file;
      if ([...gallery.querySelectorAll('img')].some(img => img.getAttribute('src') === src)) continue;
      const figure = document.createElement('figure');
      figure.className = 'person-photo'; figure.dataset.personCode = r.code;
      const link = document.createElement('a');
      link.href = src; link.target = '_blank'; link.rel = 'noopener noreferrer';
      const img = document.createElement('img');
      img.src = src; img.alt = r.caption; img.loading = 'lazy'; img.decoding = 'async';
      const caption = document.createElement('figcaption'); caption.textContent = r.caption;
      link.append(img); figure.append(link, caption); gallery.append(figure);
    }
  }


  // Death years confirmed by the owner on 2026-10-20.
  function updateMarinDaughtersDates() {
    const records = [
      {code:'2.3.4.1.3.2-K3', name:'Anka Marinova', birth:'1954', death:'2024'},
      {code:'2.3.4.1.3.2-K1', name:'Dragica Marinova', birth:'1938', death:'2023'}
    ];
    const en = resolvedLanguage === "en";
    const dates = (r, english) => english ? '(' + r.birth + '–' + r.death + ')' : '(' + r.birth + '.–' + r.death + '.)';
    const replaceDates = (text, english) => {
      let result = String(text || '');
      for (const r of records) result = result.replace(
        new RegExp(r.name + '(?:\\s*\\([^)]*\\))?', 'g'), r.name + ' ' + dates(r, english));
      return result;
    };
    const dataEl = document.getElementById('diagramData');
    if (dataEl) {
      const data = JSON.parse(dataEl.textContent);
      for (const group of [data.nodes, data.primary]) {
        if (!group) continue;
        for (const r of records) {
          const person = group[r.code];
          if (!person) continue;
          Object.assign(person, {label:r.name, labelEn:r.name, birth:r.birth, death:r.death});
        }
        for (const person of Object.values(group)) {
          if (person.detail) person.detail = replaceDates(person.detail, false);
          if (person.detailEn) person.detailEn = replaceDates(person.detailEn, true);
        }
      }
      dataEl.textContent = JSON.stringify(data);
      return;
    }
    for (const r of records) {
      for (const entry of document.querySelectorAll('span[data-person-code], h3[data-person-code], p[data-person-code]')) {
        if (entry.dataset.personCode !== r.code || !entry.textContent.includes(r.name.split(' ')[0])) continue;
        const strong = document.createElement('strong'); strong.textContent = r.code;
        const life = document.createElement('span'); life.className = 'life-date'; life.textContent = dates(r, en);
        entry.replaceChildren(strong, document.createTextNode(' ' + r.name + ' '), life);
      }
    }
    for (const element of document.querySelectorAll('p, h3, figcaption')) {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest('span[data-person-code], h3[data-person-code], p[data-person-code]')) continue;
        node.textContent = replaceDates(node.textContent, en);
      }
    }
  }

  // Optional public-only record supplement. Private sites never load this file.
  if (!isGermanPage && location.hostname === 'tandarajure-crypto.github.io' && location.pathname.startsWith('/Tandara/')) {
    window.tandaraPublicRecordsReady = new Promise(resolve => {
      const supplement = document.createElement('script');
      supplement.src = new URL('js/public-memorials.js?v=20261105-marija-caption', new URL('/Tandara/', location.origin)).href;
      supplement.onload = () => {  placeSnjezanaPortrait(); placeSilvanaPortrait(); updateMilenkaDates(); placeNediljkoFamilyPhotos(); updateMarinDaughtersDates(); resolve(); };
      supplement.onerror = () => {  placeSnjezanaPortrait(); placeSilvanaPortrait(); updateMilenkaDates(); placeNediljkoFamilyPhotos(); updateMarinDaughtersDates(); console.error('TANDARA: public memorial supplement unavailable.'); resolve(); };
      document.head.appendChild(supplement);
    });
  } else if (!isGermanPage) {
    placeSnjezanaPortrait(); placeSilvanaPortrait(); updateMilenkaDates(); placeNediljkoFamilyPhotos(); updateMarinDaughtersDates();
  }

  /* =======================================================
     ZAJEDNIČKA OBJAVA
     ======================================================= */

  const commonRoot =
    new URL(
      "../",
      script.src
    );


  const siteRoot =
    new URL(
      body.dataset.siteRoot || "./",
      document.baseURI
    );


  if (
    !document.querySelector(
      "script[data-tandara-announcement-loader]"
    )
  ) {

    const announcementUrl =
      new URL(
        "js/announcement.js",
        commonRoot
      );


    announcementUrl.search =
      new URL(
        script.src
      ).search;


    const announcementScript =
      document.createElement(
        "script"
      );


    announcementScript.src =
      announcementUrl.href;


    announcementScript.dataset
      .tandaraAnnouncementLoader =
        "true";


    announcementScript.dataset
      .siteRoot =
        siteRoot.href;


    document.head.appendChild(
      announcementScript
    );

  }


  const content =
    document.querySelector(
      "[data-site-content]"
    ) ||
    document.querySelector(
      "main"
    );

  if (!content) {
    return;
  }


  /* =======================================================
     PUTANJE
     ======================================================= */

  const templateUrl =
    new URL(
      "templates/site-shell.html",
      commonRoot
    );


  /*
     Verzija sa site-shell.js prenosi se
     i na template radi osvježavanja cachea.
  */

  templateUrl.search =
    new URL(
      script.src
    ).search;


  function commonUrl(path) {
    return new URL(
      path,
      commonRoot
    ).href;
  }


  function siteUrl(path) {
    return new URL(
      path,
      siteRoot
    ).href;
  }


  /* =======================================================
     JEZIK
     ======================================================= */

  const language = resolvedLanguage;

  const isEnglish = resolvedLanguage === "en";
  const isGerman = resolvedLanguage === "de";


  /* =======================================================
     TEKSTOVI
     ======================================================= */

  const TEXT =
    Object.freeze({
      hr:
        Object.freeze({
          siteTitle:
            "TANDARA-PREZIME",

          shellLabel:
            "Glavna navigacija",

          languageLabel:
            "Jezik i početna stranica",

          navigationLabel:
            "Glavni izbornik",

          home:
            "Početna stranica",

          author:
            "Autor",

          visitors:
            "Posjetitelji"
        }),

      en:
        Object.freeze({
          siteTitle:
            "TANDARA — SURNAME",

          shellLabel:
            "Main navigation",

          languageLabel:
            "Language and home page",

          navigationLabel:
            "Main navigation",

          home:
            "Home",

          author:
            "Author",

          visitors:
            "Visitors"
        }),

      de:
        Object.freeze({
          siteTitle:
            "TANDARA — FAMILIENNAME",

          shellLabel:
            "Hauptnavigation",

          languageLabel:
            "Sprache und Startseite",

          navigationLabel:
            "Hauptmenü",

          home:
            "Startseite",

          author:
            "Autor",

          visitors:
            "Besucher"
        })
    });


  const text =
    isEnglish
      ? TEXT.en
      : isGerman
        ? TEXT.de
        : TEXT.hr;


  const NAVIGATION =
    Object.freeze({
      author:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "O autoru i projektu",

              route:
                "autor-hr.html"
            }),

          en:
            Object.freeze({
              label:
                "About the Author and Project",

              route:
                "autor-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Über den Autor und das Projekt",

              route:
                "autor-de.html"
            })
        }),

      origin:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Podrijetlo prezimena",

              route:
                "podrijetlo-hr.html"
            }),

          en:
            Object.freeze({
              label:
                "Origin of the Surname",

              route:
                "podrijetlo-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Herkunft des Familiennamens",

              route:
                "podrijetlo-de.html"
            })
        }),

      genealogy:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Rodoslovlje roda",

              route:
                "rodoslovlje-hr.html"
            }),

          en:
            Object.freeze({
              label:
                "Family Genealogy",

              route:
                "rodoslovlje-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Familienstammbaum",

              route:
                "rodoslovlje-de.html"
            })
        }),

      migration:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Migracije i rasprostranjenost",

              route:
                "migracije-hr.html"
            }),

          en:
            Object.freeze({
              label:
                "Migration and Distribution",

              route:
                "migracije-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Migration und Verbreitung",

              route:
                "migracije-de.html"
            })
        }),

      life:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Život kroz 5 stoljeća",

              route:
                "zivot.html"
            }),

          en:
            Object.freeze({
              label:
                "Life Across Five Centuries",

              route:
                "zivot-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Leben im Wandel von fünf Jahrhunderten",

              route:
                "zivot-de.html"
            })
        }),

      facts:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Zanimljivosti",

              route:
                "zanimljivosti.html"
            }),

          en:
            Object.freeze({
              label:
                "Interesting Facts",

              route:
                "zanimljivosti-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Wissenswertes",

              route:
                "zanimljivosti-de.html"
            })
        }),

      instructions:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Upute",

              route:
                "upute.html"
            }),

          en:
            Object.freeze({
              label:
                "Instructions",

              route:
                "upute-en.html"
            }),

          de:
            Object.freeze({
              label:
                "Anleitung",

              route:
                "upute-de.html"
            })
        }),

      contact:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Kontakt i suradnja",

              route:
                "kontakti.html"
            }),

          en:
            Object.freeze({
              label:
                "Contact and Collaboration",

              route:
                "contacts.html"
            }),

          de:
            Object.freeze({
              label:
                "Kontakt und Zusammenarbeit",

              route:
                "kontakti-de.html"
            })
        }),

      guestbook:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Knjiga poruka",

              route:
                "knjiga-poruka.html"
            }),

          en:
            Object.freeze({
              label:
                "Visitor Messages",

              route:
                "visitors-messages.html"
            }),

          de:
            Object.freeze({
              label:
                "Gästebuch",

              route:
                "knjiga-poruka-de.html"
            })
        }),

      privacy:
        Object.freeze({
          hr:
            Object.freeze({
              label:
                "Politika privatnosti",

              route:
                "privatnost.html"
            }),

          en:
            Object.freeze({
              label:
                "Privacy Policy",

              route:
                "privacy.html"
            }),

          de:
            Object.freeze({
              label:
                "Datenschutzerklärung",

              route:
                "privatnost-de.html"
            })
        })
    });


  const IMAGES =
    Object.freeze({

      home:
        "slike/ikone/pocetna.png",

      menu:
        "slike/ikone/stablo.png",

      hrFlag:
        "slike/ikone/zastava-hr.png",

      enFlag:
        "slike/ikone/zastava-uk.png",

      deFlag:
        "slike/ikone/zastava-de.png",

      author:
        "slike/common-foto/jure.webp"

    });


  /* =======================================================
     POMOĆNE FUNKCIJE
     ======================================================= */

  // Cloudflare Pages uses extensionless URLs; GitHub Pages retains .html.
  // Treat both forms, including the directory index, as the same page.
  function normalizePagePath(pathname) {
    return pathname
      .replace(/\/index\.html$/i, "/")
      .replace(/\.html$/i, "")
      .replace(/\/+$/, "") || "/";
  }

  function currentPathname() {
    return normalizePagePath(window.location.pathname);
  }


  function markCurrentLink(link) {
    if (
      !link ||
      !link.href
    ) {
      return;
    }


    const linkUrl =
      new URL(
        link.href,
        document.baseURI
      );


    if (
      linkUrl.origin ===
        window.location.origin &&
      normalizePagePath(linkUrl.pathname) ===
        currentPathname()
    ) {

      link.setAttribute(
        "aria-current",
        "page"
      );

    }
  }


  /* =======================================================
     HOME
     ======================================================= */

  function configureHome(shell) {

    const link =
      shell.querySelector(
        '[data-role="home-link"]'
      );


    const icon =
      shell.querySelector(
        '[data-role="home-icon"]'
      );


    const label =
      shell.querySelector(
        '[data-role="home-label"]'
      );


    if (link) {

      link.href =
        siteUrl(
          isEnglish
            ? "index-en.html"
            : isGerman
              ? "index-de.html"
              : "index.html"
        );


      link.setAttribute(
        "aria-label",
        text.home
      );

    }


    if (icon) {

      icon.src =
        commonUrl(
          IMAGES.home
        );

    }


    if (label) {

      label.textContent =
        text.home;

    }

  }


  /* =======================================================
     JEZIČNE ZASTAVICE
     ======================================================= */

  function configureLanguages(shell) {

    const navigation =
      shell.querySelector(
        '[data-role="language-switch"]'
      );


    const hrLink =
      shell.querySelector(
        '[data-role="hr-link"]'
      );


    const enLink =
      shell.querySelector(
        '[data-role="en-link"]'
      );


    const deLink =
      shell.querySelector(
        '[data-role="de-link"]'
      );


    const hrFlag =
      shell.querySelector(
        '[data-role="hr-flag"]'
      );


    const enFlag =
      shell.querySelector(
        '[data-role="en-flag"]'
      );


    const deFlag =
      shell.querySelector(
        '[data-role="de-flag"]'
      );


    if (hrFlag) {

      hrFlag.src =
        commonUrl(
          IMAGES.hrFlag
        );

    }


    if (enFlag) {

      enFlag.src =
        commonUrl(
          IMAGES.enFlag
        );

    }


    if (deFlag) {

      deFlag.src =
        commonUrl(
          IMAGES.deFlag
        );

    }


    const hrPage =
      body.dataset.pageHr;


    const enPage =
      body.dataset.pageEn;


    const dePage =
      body.dataset.pageDe || "index-de.html";


    if (!navigation) {
      return;
    }


    navigation.setAttribute(
      "aria-label",
      text.languageLabel
    );


    if (hrLink) {

      if (hrPage) {

        hrLink.href =
          siteUrl(
            hrPage
          );

      } else {

        hrLink.removeAttribute(
          "href"
        );

      }

    }


    if (enLink) {

      if (enPage) {

        enLink.href =
          siteUrl(
            enPage
          );

      } else {

        enLink.removeAttribute(
          "href"
        );

      }

    }


    if (deLink) {

      deLink.href =
        siteUrl(
          dePage
        );

    }


    const currentLanguageLink =
      isEnglish
        ? enLink
        : isGerman
          ? deLink
          : hrLink;


    [hrLink, enLink, deLink]
      .filter(Boolean)
      .forEach((link) => {

        if (link === currentLanguageLink) {

          link.setAttribute(
            "aria-current",
            "page"
          );

        } else {

          link.removeAttribute(
            "aria-current"
          );

        }

      });


    navigation.hidden =
      false;

  }


  /* =======================================================
     NASLOV
     ======================================================= */

  function configureTitle(shell) {

    const title =
      shell.querySelector(
        '[data-role="site-title"]'
      );


    if (!title) {
      return;
    }


    title.textContent =
      text.siteTitle;

  }


  /* =======================================================
     GLAVNI IZBORNIK
     ======================================================= */

  function configureNavigation(shell) {

    const navigation =
      shell.querySelector(
        '[data-role="main-navigation"]'
      );


    if (navigation) {

      navigation.setAttribute(
        "aria-label",
        text.navigationLabel
      );

    }


    shell
      .querySelectorAll(
        "[data-nav-key]"
      )
      .forEach(
        (link) => {

          const key =
            link.dataset.navKey;


          const item =
            NAVIGATION[key];


          if (!item) {

            link.closest("li")
              ?.remove();

            return;
          }


          const config =
            isEnglish
              ? item.en
              : isGerman
                ? item.de
                : item.hr;


          link.href =
            siteUrl(
              config.route
            );


          const label =
            link.querySelector(
              "span"
            );


          if (label) {

            label.textContent =
              config.label;

          } else {

            link.textContent =
              config.label;

          }


          markCurrentLink(
            link
          );

          // Life chapters belong to the same menu item on both sites.
          if (key === "life" && /^(hr|en|de)$/.test(resolvedLanguage) &&
              /^zivot-(?:0[0-9]|1[01])-(?:hr|en|de)(?:\.html)?$/.test(pathFile)) {
            link.setAttribute("aria-current", "page");
          }

        }
      );


    shell
      .querySelectorAll(
        '[data-role="menu-icon"]'
      )
      .forEach(
        (icon) => {

          icon.src =
            commonUrl(
              IMAGES.menu
            );

        }
      );

  }


  /* =======================================================
     AUTOR

     AUTOR | fotografija | Jure
                        | Tandara
     ======================================================= */

  function configureAuthor(shell) {

    const wrapper =
      shell.querySelector(
        '[data-role="author"]'
      );


    const label =
      shell.querySelector(
        '[data-role="author-label"]'
      );


    const link =
      shell.querySelector(
        '[data-role="author-link"]'
      );


    const image =
      shell.querySelector(
        '[data-role="author-image"]'
      );


    if (
      !wrapper ||
      !link ||
      !image
    ) {
      return;
    }


    if (label) {

      label.textContent =
        text.author;

    }


    const imagePath =
      body.dataset.authorImage ||
      IMAGES.author;


    image.src =
      commonUrl(
        imagePath
      );


    link.href =
      siteUrl(
        isEnglish
          ? NAVIGATION.author.en.route
          : isGerman
            ? NAVIGATION.author.de.route
            : NAVIGATION.author.hr.route
      );


    wrapper.hidden =
      false;

  }


  /* =======================================================
     FLAGCOUNTER
     ======================================================= */

  function configureFlagCounter(shell) {

    const title =
      shell.querySelector(
        '[data-role="flag-counter-title"]'
      );


    const image =
      shell.querySelector(
        '[data-role="flag-counter-image"]'
      );


    if (title) {

      title.textContent =
        text.visitors;

    }


    if (!image) {
      return;
    }


    if (
      window.location.hostname.toLowerCase() ===
      "privat-tvz.pages.dev"
    ) {

      image.setAttribute(
        "data-flag-counter-src",
        "/__flagcounter"
      );

      const link =
        image.closest("a");

      if (link) {
        link.href =
          "/__flagcounter/stats";
      }

    }


    const source =
      image.getAttribute(
        "data-flag-counter-src"
      );


    if (!source) {
      return;
    }


    image.src =
      source;


    image.removeAttribute(
      "data-flag-counter-src"
    );

  }


  /* =======================================================
     ARIA SHELLA
     ======================================================= */

  function configureShellLabel(shell) {

    shell.setAttribute(
      "aria-label",
      text.shellLabel
    );

  }


  /* =======================================================
     POSTAVLJANJE SHELLA
     ======================================================= */

  function installShell(shell) {

    if (
      document.querySelector(
        "[data-role='site-shell']"
      )
    ) {
      return;
    }


    const existingLayout =
      content.closest(
        ".site-layout"
      );


    if (existingLayout) {

      existingLayout.prepend(
        shell
      );

    } else {

      const layout =
        document.createElement(
          "div"
        );


      layout.className =
        "site-layout";


      content.before(
        layout
      );


      layout.append(
        shell,
        content
      );

    }


    content.classList.add(
      "site-content"
    );


    body.classList.add(
      "site-shell-ready"
    );

  }


  /* =======================================================
     UČITAVANJE TEMPLATEA
     ======================================================= */

  function loadTemplate() {

    const embedded = document.getElementById("tandara-site-shell");
    const menu = embedded?.content?.querySelector('[data-role="site-shell"]');
    if (menu) return Promise.resolve(menu.cloneNode(true));

    // Older pages can still use the common template.
    return fetch(
      templateUrl,
      {
        cache:
          "default",

        credentials:
          "omit"
      }
    )

      .then(
        (response) => {

          if (!response.ok) {

            throw new Error(
              `HTTP ${response.status}`
            );

          }


          return response.text();

        }
      )


      .then(
        (source) => {

          const parsed =
            new DOMParser()
              .parseFromString(
                source,
                "text/html"
              );


          const template =
            parsed.getElementById(
              "tandara-site-shell"
            );


          if (
            !template ||
            !template.content
          ) {

            throw new Error(
              "Nije pronađen template #tandara-site-shell."
            );

          }


          const shell =
            template.content
              .querySelector(
                '[data-role="site-shell"]'
              )
              ?.cloneNode(
                true
              );


          if (!shell) {

            throw new Error(
              "Site shell nije pronađen u templateu."
            );

          }


          return shell;

        }
      );

  }


  /* =======================================================
     POKRETANJE
     ======================================================= */

  function init() {

    if (
      body.dataset
        .siteShellReady ===
      "true"
    ) {
      return;
    }


    loadTemplate()

      .then(
        (shell) => {

          configureShellLabel(
            shell
          );

          configureHome(
            shell
          );

          configureLanguages(
            shell
          );

          configureTitle(
            shell
          );

          configureNavigation(
            shell
          );

          configureAuthor(
            shell
          );

          configureFlagCounter(
            shell
          );

          installShell(
            shell
          );


          body.dataset
            .siteShellReady =
              "true";


          window.dispatchEvent(
            new CustomEvent(
              "tandara:site-shell-ready"
            )
          );

        }
      )


      .catch(
        (error) => {

          body.classList.add(
            "site-shell-unavailable"
          );


          console.error(
            "TANDARA site shell nije učitan:",
            error
          );

        }
      );

  }


  /* =======================================================
     JAVNO SUČELJE
     ======================================================= */

  window.TandaraSiteShell =
    Object.freeze({
      init
    });


  if (
    document.readyState ===
    "loading"
  ) {

    document.addEventListener(
      "DOMContentLoaded",
      init,
      {
        once: true
      }
    );

  } else {

    init();

  }

})();



/* Photo captions: one line unless their container overflows, then two whole-word lines. */
(() => {
  'use strict';
  const selector = '.branch-card figcaption, .content-card figcaption, .person-details figcaption';
  let pending = false;
  let observer;
  const watched = new WeakMap();
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
    for (const entry of entries) {
      const width = entry.contentRect.width;
      if (watched.get(entry.target) !== width) {
        watched.set(entry.target, width);
        schedule();
      }
    }
  }) : null;

  function chooseBreak(text, measure) {
    let best = null;
    for (const match of text.matchAll(/\s+/g)) {
      const left = text.slice(0, match.index).trim();
      const right = text.slice(match.index + match[0].length).trim();
      if (!left || !right) continue;
      const width = Math.max(measure(left), measure(right));
      if (!best || width < best.width) best = { offset: match.index, width };
    }
    return best;
  }

  function containerFor(caption) {
    return caption.closest('.person-photo-gallery, #personDetailsGallery, .person-details') ||
      caption.closest('figure')?.parentElement;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(layout);
  }

  function layout() {
    pending = false;
    observer?.disconnect();
    document.querySelectorAll('br[data-caption-overflow-break]').forEach(br => {
      const parent = br.parentNode;
      br.remove();
      parent.normalize();
    });
    const groups = new Map();
    document.querySelectorAll(selector).forEach(caption => {
      const container = containerFor(caption);
      if (!container || !caption.getClientRects().length) return;
      if (!groups.has(container)) groups.set(container, []);
      groups.get(container).push(caption);
      if (resize && !watched.has(container)) {
        watched.set(container, container.getBoundingClientRect().width);
        resize.observe(container);
      }
    });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (context) for (const [container, captions] of groups) {
      if (container.scrollWidth <= container.clientWidth + 1) continue;
      const candidates = [];
      for (const caption of captions) {
        // Preserve authored line breaks and link markup; never split a word or a URL.
        if (caption.querySelector('br')) continue;
        const text = caption.textContent;
        const image = caption.closest('figure')?.querySelector('img, video');
        const imageWidth = image?.getBoundingClientRect().width || 0;
        const style = getComputedStyle(caption);
        context.font = style.font || `${style.fontSize} ${style.fontFamily}`;
        const measure = value => context.measureText(value.replace(/\s+/g, ' ')).width;
        const fullWidth = measure(text.trim());
        if (imageWidth && fullWidth <= imageWidth + 1) continue;
        const split = chooseBreak(text, measure);
        if (split) candidates.push({caption, split, saving: fullWidth - Math.max(imageWidth, split.width)});
      }
      candidates.sort((a, b) => b.saving - a.saving);
      for (const {caption, split, saving} of candidates) {
        if (container.scrollWidth <= container.clientWidth + 1) break;
        if (saving <= 1) continue;
        const walker = document.createTreeWalker(caption, NodeFilter.SHOW_TEXT);
        let remaining = split.offset;
        let node;
        while ((node = walker.nextNode())) {
          if (remaining <= node.length) {
            const range = document.createRange();
            range.setStart(node, remaining);
            range.collapse(true);
            const br = document.createElement('br');
            br.dataset.captionOverflowBreak = '';
            range.insertNode(br);
            break;
          }
          remaining -= node.length;
        }
      }
    }
    observer?.observe(document.body, {childList:true, subtree:true, characterData:true});
  }

  function start() {
    observer = new MutationObserver(schedule);
    window.addEventListener('resize', schedule);
    window.addEventListener('tandara:site-shell-ready', schedule);
    document.addEventListener('load', schedule, true);
    if (document.fonts) document.fonts.ready.then(schedule);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();

/* Keep multiple galleries of the SAME person as one horizontal photo row.
   Never join galleries with different or unknown genealogy codes. */
(() => {
  'use strict';
  function samePersonCode(gallery) {
    const figures = [...gallery.children].filter(el => el.matches('figure.person-photo'));
    if (!figures.length) return '';
    const codes = figures.map(fig => fig.dataset.personCode || '');
    return codes[0] && codes.every(code => code === codes[0]) ? codes[0] : '';
  }
  function combineAdjacentPersonGalleries() {
    document.querySelectorAll('.branch-card .person-photo-gallery').forEach(gallery => {
      if (!gallery.isConnected) return;
      const code = samePersonCode(gallery);
      if (!code) return;
      let next = gallery.nextElementSibling;
      while (next && next.matches('.person-photo-gallery') && samePersonCode(next) === code) {
        const remove = next;
        next = next.nextElementSibling;
        [...remove.children].forEach(child => gallery.appendChild(child));
        remove.remove();
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', combineAdjacentPersonGalleries, {once:true});
  } else combineAdjacentPersonGalleries();
})();


/* RELIABLE GENEALOGY PHOTOS — public + private branches and diagrams.
   Two bounded cache-busting retries, including dynamically added person cards.
   Preserve lazy loading, original links and privacy; never substitute another photo. */
(() => {
  'use strict';
  if (window.tandaraReliablePhotos) return;
  window.tandaraReliablePhotos = { version: '2026-11-13' };

  const tracked = new WeakMap();
  const retryKey = 'tandara_photo_retry';
  const retryDelays = [900, 2200];
  const isEnglish = () => document.documentElement.lang === "en";
  const isGerman = () => document.documentElement.lang === "de";

  function photoUrl(img) {
    if (!(img instanceof HTMLImageElement) || !img.isConnected ||
        !img.closest('main.branch-content, main.diagram-shell, #personDetails, .person-details')) return null;
    const raw = img.getAttribute('src');
    if (!raw || /^(?:data:|blob:)/i.test(raw)) return null;
    try {
      const url = new URL(raw, document.baseURI);
      if (!/^https?:$/.test(url.protocol) || /\/slike\/ikone\//i.test(url.pathname)) return null;
      const shared = url.hostname === 'tandarajure-crypto.github.io' &&
        /\/(?:tandara-common|Tandara)\/slike\//i.test(url.pathname);
      const rawGithub = url.hostname === 'raw.githubusercontent.com' &&
        url.pathname.startsWith('/tandarajure-crypto/tandara-common/') &&
        url.pathname.includes('/slike/');
      const local = url.origin === location.origin && url.pathname.includes('/slike/');
      if (!shared && !rawGithub && !local) return null;
      url.searchParams.delete(retryKey);
      url.searchParams.delete('media_retry');
      url.searchParams.delete('private_photo_retry');
      url.searchParams.delete('photo_retry');
      return url.href;
    } catch (_) { return null; }
  }

  function inView(img) {
    const rect = img.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 &&
      rect.bottom >= -200 && rect.right >= 0 &&
      rect.top <= innerHeight + 200 && rect.left <= innerWidth;
  }

  function restore(img, state) {
    if (state.timer !== null) clearTimeout(state.timer);
    state.timer = null;
    if (state.status) { state.status.remove(); state.status = null; }
    if (state.changedDisplay) {
      if (state.displayValue) img.style.setProperty('display', state.displayValue, state.displayPriority);
      else img.style.removeProperty('display');
      state.changedDisplay = false;
    }
    if (state.changedLoading) {
      if (state.loadingValue === null) img.removeAttribute('loading');
      else img.setAttribute('loading', state.loadingValue);
      state.changedLoading = false;
    }
    img.removeAttribute('data-photo-load-state');
  }

  function showStatus(img, state, exhausted) {
    if (!state.changedDisplay) {
      state.displayValue = img.style.getPropertyValue('display');
      state.displayPriority = img.style.getPropertyPriority('display');
      state.changedDisplay = true;
    }
    // Only a failed photograph becomes eager. Off-screen healthy photos remain lazy.
    if (!state.changedLoading) {
      state.loadingValue = img.getAttribute('loading');
      state.changedLoading = true;
    }
    img.loading = 'eager';
    img.style.setProperty('display', 'none', 'important');

    if (!state.status) {
      const host = img.closest('figure') ||
        (img.parentElement?.tagName === 'A' ? img.parentElement.parentElement : img.parentElement);
      if (!host) return;
      const status = document.createElement('div');
      status.className = 'tandara-photo-load-status';
      status.setAttribute('role', 'status');
      status.style.cssText =
        'box-sizing:border-box;display:block;max-width:100%;margin:6px 0;padding:8px 10px;' +
        'border:1px solid #aaa;border-radius:5px;font:13px/1.4 Arial,sans-serif;' +
        'overflow-wrap:anywhere;background:transparent;';
      const message = document.createElement('span');
      message.className = 'tandara-photo-load-message';
      status.appendChild(message);
      const controls = document.createElement('span');
      controls.className = 'tandara-photo-load-controls';
      controls.style.cssText = 'display:block;margin-top:6px;';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = isGerman() ? 'Erneut versuchen' : isEnglish() ? 'Try again' : 'Pokušaj ponovno';
      button.style.cssText = 'font:inherit;padding:3px 8px;margin-right:10px;cursor:pointer;';
      button.addEventListener('click', () => {
        if (!img.isConnected) return;
        state.retries = 0;
        state.timer = null;
        showStatus(img, state, false);
        const retryUrl = new URL(state.source);
        retryUrl.searchParams.set(retryKey, 'manual-' + Date.now());
        img.src = retryUrl.href;
      });
      const link = document.createElement('a');
      link.href = state.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = isGerman() ? 'Original öffnen' : isEnglish() ? 'Open original' : 'Otvori izvornik';
      controls.append(button, link);
      status.appendChild(controls);
      host.appendChild(status);
      state.status = status;
    }
    state.status.querySelector('.tandara-photo-load-message').textContent = exhausted
      ? (isGerman() ? 'Foto derzeit nicht verfügbar.' : isEnglish() ? 'Photo currently unavailable.' : 'Fotografija trenutačno nije dostupna.')
      : (isGerman() ? 'Foto wird erneut geladen…' : isEnglish() ? 'Retrying photograph…' : 'Ponovno učitavanje fotografije…');
    state.status.querySelector('.tandara-photo-load-controls').hidden = !exhausted;
    img.dataset.photoLoadState = exhausted ? 'unavailable' : 'retrying';
  }

  function fail(img) {
    const state = track(img);
    if (!state || state.timer !== null || img.naturalWidth > 0) return;
    if (state.retries >= retryDelays.length) {
      showStatus(img, state, true);
      return;
    }
    showStatus(img, state, false);
    const attempt = ++state.retries;
    state.timer = setTimeout(() => {
      state.timer = null;
      if (!img.isConnected || img.naturalWidth > 0 || photoUrl(img) !== state.source) return;
      const next = new URL(state.source);
      next.searchParams.set(retryKey, String(attempt));
      img.src = next.href;
    }, retryDelays[attempt - 1]);
  }

  function track(img) {
    const source = photoUrl(img);
    const previous = tracked.get(img);
    if (previous && previous.source !== source) {
      restore(img, previous);
      tracked.delete(img);
    }
    if (!source) return null;
    let state = tracked.get(img);
    if (!state) {
      state = {
        source, retries: 0, timer: null, status: null,
        changedDisplay: false, changedLoading: false,
        displayValue: '', displayPriority: '', loadingValue: null
      };
      tracked.set(img, state);
    }
    return state;
  }

  function scan(root) {
    if (root instanceof HTMLImageElement) check(root);
    if (root.querySelectorAll) root.querySelectorAll('img[src]').forEach(check);
  }

  function check(img) {
    const state = track(img);
    if (state && img.complete && img.naturalWidth === 0 && inView(img)) fail(img);
  }

  document.addEventListener('error', (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.srcset.includes('/tandara-common/preview/') && !img.classList.contains('tandara-announcement__image')) {
      img.removeAttribute('srcset');
      return;
    }
    fail(img);
  }, true);
  document.addEventListener('load', (event) => {
    if (!(event.target instanceof HTMLImageElement) || event.target.naturalWidth === 0) return;
    const state = tracked.get(event.target);
    if (state) restore(event.target, state);
  }, true);

  scan(document);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') check(record.target);
      else for (const node of record.addedNodes) {
        if (node.nodeType === 1) scan(node);
      }
    }
  }).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['src']
  });
  // Catch cached failures whose error fired before the deferred script ran.
  window.addEventListener('load', () => scan(document), { once: true });
})();
