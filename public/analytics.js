(() => {
  const bootstrap = document.getElementById("google-analytics");
  if (!bootstrap || bootstrap.dataset.initialized) return;
  const { measurementId, origin } = bootstrap.dataset;
  // A production artifact may also be served locally or on a preview host.
  if (!/^G-[A-Z0-9]+$/.test(measurementId || "") || location.origin !== origin) return;
  if (window[`ga-disable-${measurementId}`]) return;
  bootstrap.dataset.initialized = "true";

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  // This is a multi-page site: one config per document sends its page view.
  window.gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(tag);
})();
