import { useEffect } from "react";
import axiosApi from "../api/axios";

function setMeta(attribute, key, content) {
  if (!content) return;
  let node = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attribute, key);
    document.head.appendChild(node);
  }
  node.setAttribute("content", content);
}

function loadGoogleContainers(rawIds) {
  const ids = [...new Set(String(rawIds || "").split(/[\s,;]+/).map(x => x.trim()).filter(x => /^GTM-[A-Z0-9]+$/i.test(x)))];
  if (!ids.length) return;
  window.dataLayer = window.dataLayer || [];
  if (!window.__ghsGtmStarted) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    window.__ghsGtmStarted = true;
  }
  ids.forEach(id => {
    const scriptId = `ghs-gtm-${id}`;
    if (document.getElementById(scriptId)) return;
    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  });
}

function loadAhrefs(key) {
  const value = String(key || "").trim();
  if (!value || document.getElementById("ghs-ahrefs-analytics")) return;
  const script = document.createElement("script");
  script.id = "ghs-ahrefs-analytics";
  script.src = "https://analytics.ahrefs.com/analytics.js";
  script.async = true;
  script.dataset.key = value;
  document.head.appendChild(script);
}

export default function SiteSeo() {
  useEffect(() => {
    let active = true;
    axiosApi.get("/settings")
      .then(({ data }) => {
        if (!active) return;
        const settings = data?.settings || {};
        const title = settings.meta_title || settings.site_name || "Global Health Sphere";
        document.title = title;
        setMeta("name", "description", settings.meta_description || "");
        setMeta("name", "keywords", settings.meta_keywords || "");
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", settings.meta_description || "");
        setMeta("property", "og:type", "website");
        setMeta("name", "twitter:card", "summary_large_image");
        setMeta("name", "msvalidate.01", settings.msvalidate_code || "");
        loadGoogleContainers(settings.google_tag_ids);
        loadAhrefs(settings.ahrefs_verification_key);
      })
      .catch(error => console.error("Could not load public SEO settings:", error));
    return () => { active = false; };
  }, []);
  return null;
}
