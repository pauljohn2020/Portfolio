
(() => {
  "use strict";

  const CONSENT_KEY = "parzival_analytics_consent";
  const GA_MEASUREMENT_ID = ""; // Add your G-XXXXXXXXXX ID later

  const banner = document.getElementById("consentBanner");
  const acceptButton = document.getElementById("acceptAnalytics");
  const rejectButton = document.getElementById("rejectAnalytics");
  const manageButton = document.getElementById("manageAnalytics");

  function disableAnalytics() {
    if (!GA_MEASUREMENT_ID) return;

    window["ga-disable-" + GA_MEASUREMENT_ID] = true;

    if (window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: "denied"
      });
    }
  }

  function loadAnalytics() {
    if (!GA_MEASUREMENT_ID) return;
    if (document.getElementById("ga4-script")) return;

    window["ga-disable-" + GA_MEASUREMENT_ID] = false;

    window.dataLayer = window.dataLayer || [];

    function gtag() {
      window.dataLayer.push(arguments);
    }

    window.gtag = gtag;

    gtag("consent", "default", {
      analytics_storage: "granted"
    });

    gtag("js", new Date());
    gtag("config", GA_MEASUREMENT_ID);

    const script = document.createElement("script");
    script.id = "ga4-script";
    script.async = true;
    script.src =
      `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

    document.head.appendChild(script);
  }

  function showBanner() {
    if (banner) banner.hidden = false;
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function saveChoice(choice) {
    localStorage.setItem(CONSENT_KEY, choice);
    hideBanner();

    if (choice === "accepted") {
      loadAnalytics();
    } else {
      disableAnalytics();
    }
  }

  const savedChoice = localStorage.getItem(CONSENT_KEY);

  if (savedChoice === "accepted") {
    loadAnalytics();
  } else if (savedChoice === "rejected") {
    disableAnalytics();
  } else {
    showBanner();
  }

  acceptButton?.addEventListener("click", () => {
    saveChoice("accepted");
  });

  rejectButton?.addEventListener("click", () => {
    saveChoice("rejected");
  });

  manageButton?.addEventListener("click", () => {
    disableAnalytics();
    localStorage.removeItem(CONSENT_KEY);
    showBanner();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
