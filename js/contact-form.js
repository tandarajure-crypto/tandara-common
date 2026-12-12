
(() => {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const success = document.getElementById("form-success");

  if (success && params.get("sent") === "1") {
    success.hidden = false;
  }

  const form = document.querySelector(".archive-contact-form");
  if (!form) return;

  const lang = document.documentElement.lang || window.TandaraLanguage?.get() || "hr";
  const isEnglish = lang.startsWith("en");
  const isGerman = lang.startsWith("de");
  const submitButton = form.querySelector('button[type="submit"]');
  const honey = form.querySelector('input[name="_honey"]');
  const messageField = form.querySelector(
    'textarea[name="Poruka"], textarea[name="Message"], textarea[name="Nachricht"]'
  );
  const cooldownMs = 60000;
  const storageKey = "tandara-contact-last-submit-v1";

  function showMessage(hr, en) {
    if (!success) return;

    success.hidden = false;
    success.textContent = isGerman ? (hr.startsWith("Obrazac je poslan prebrzo") ? "Das Formular wurde zu schnell gesendet. Bitte warten Sie einige Sekunden und versuchen Sie es erneut." : hr.startsWith("Radi zaštite") ? "Bitte warten Sie aus Sicherheitsgründen noch " + (hr.match(/\d+/)?.[0] || "") + " Sekunden, bevor Sie die Nachricht erneut senden." : hr.startsWith("Poruka sadrži") ? "Die Nachricht enthält ungewöhnlich viele Links. Bitte reduzieren Sie die Anzahl der Links und versuchen Sie es erneut." : "Ihre Nachricht wurde gesendet.") : isEnglish ? en : hr;
    success.setAttribute("role", "alert");
    success.scrollIntoView({ block: "nearest" });
  }

  function getLastSubmit() {
    try {
      const value = Number(localStorage.getItem(storageKey));
      return Number.isFinite(value) ? value : 0;
    } catch (_) {
      return 0;
    }
  }

  function setLastSubmit(value) {
    try {
      localStorage.setItem(storageKey, String(value));
    } catch (_) {
      // The form can still be submitted when storage is unavailable.
    }
  }

  function trimTextFields() {
    form
      .querySelectorAll('input[type="text"], input[type="email"], textarea')
      .forEach((field) => {
        if (field !== honey) field.value = field.value.trim();
      });
  }

  const publish = form.querySelector('[data-publish-message]');
  const names = form.querySelector('[data-publish-details]');
  function syncPublish() {
    if (!publish || !names) return;
    const allow = publish.querySelector('input[value="DA"]:checked, input[value="YES"]:checked, input[value="JA"]:checked');
    names.hidden = !allow;
    if (!allow) {
      const no = names.querySelector('input[value="NE"], input[value="NO"], input[value="NEIN"]');
      if (no) no.checked = true;
    }
  }
  if (publish) publish.addEventListener("change", syncPublish);
  syncPublish();

  const messages = {
    hr: {name:"Upišite svoje ime i prezime.",city:"Upišite mjesto u kojem živite.",country:"Odaberite državu s ponuđenog popisa.",email:"Upišite ispravnu e-mail adresu, npr. ime@primjer.hr.",privacy:"Označite da ste upoznati s Politikom privatnosti.",message:"Upišite poruku koju želite poslati."},
    en: {name:"Enter your full name.",city:"Enter the city or town where you live.",country:"Select your country from the list.",email:"Enter a valid email address, e.g. name@example.com.",privacy:"Confirm that you have read the Privacy Policy.",message:"Enter the message you want to send."},
    de: {name:"Geben Sie Ihren Vor- und Nachnamen ein.",city:"Geben Sie Ihren Wohnort ein.",country:"Wählen Sie Ihr Land aus der Liste aus.",email:"Geben Sie eine gültige E-Mail-Adresse ein, z. B. name@beispiel.de.",privacy:"Bestätigen Sie, dass Sie die Datenschutzerklärung zur Kenntnis genommen haben.",message:"Geben Sie die Nachricht ein, die Sie senden möchten."}
  }[isGerman?"de":isEnglish?"en":"hr"];
  const fields = [
    ["name",form.querySelector("#ime, #name")],
    ["city",form.querySelector("#contact-city")],
    ["country",form.querySelector("#contact-country")],
    ["email",form.querySelector('input[type="email"]')],
    ["privacy",form.querySelector('input[type="checkbox"][required]')],
    ["message",messageField]
  ];
  function checkFields(){
    for(const [key,field] of fields){
      if(!field)continue;
      field.setCustomValidity("");
      if(!field.checkValidity() || (field.type==="text" && !field.value.trim())){
        field.setCustomValidity(messages[key]);
        field.focus();
        field.reportValidity();
        return false;
      }
    }
    return true;
  }
  for(const [,field] of fields){
    if(!field)continue;
    for(const event of ["input","change"])field.addEventListener(event,()=>field.setCustomValidity(""));
  }
  form.noValidate=true;

  form.addEventListener("submit", (event) => {
    if (event.defaultPrevented) return;

    trimTextFields();
    syncPublish();

    if (!checkFields()) { event.preventDefault(); return; }

    if (honey && honey.value.trim()) {
      event.preventDefault();
      window.alert(isGerman?"Laden Sie die Seite neu und füllen Sie das Formular erneut aus.":isEnglish?"Reload the page and fill in the form again.":"Osvježite stranicu i ponovno ispunite obrazac.");
      return;
    }

    const now = Date.now();
    const lastSubmit = getLastSubmit();
    const remaining = cooldownMs - (now - lastSubmit);
    if (lastSubmit && remaining > 0) {
      event.preventDefault();
      const seconds = Math.ceil(remaining / 1000);
      showMessage(
        `Radi zaštite od neželjenih poruka pričekajte još ${seconds} sekundi prije ponovnog slanja.`,
        `To protect against message flooding, please wait another ${seconds} seconds before sending again.`
      );
      return;
    }

    if (messageField) {
      const urls = (messageField.value.match(/https?:\/\//gi) || []).length;
      if (urls > 6) {
        event.preventDefault();
        showMessage(
          "Poruka sadrži neuobičajeno velik broj poveznica. Smanjite broj poveznica i pokušajte ponovno.",
          "The message contains an unusually large number of links. Reduce the number of links and try again."
        );
        return;
      }
    }


    setLastSubmit(now);
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-disabled", "true");
      submitButton.textContent = isGerman ? "Wird gesendet…" : isEnglish ? "Sending…" : "Šaljem…";
    }
  });
})();
