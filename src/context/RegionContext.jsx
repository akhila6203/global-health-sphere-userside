import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { countries } from "../data/countries";
import { COUNTRY_CODE_TO_SLUG, timezoneToCode } from "../data/geo";

// IP-based country detection used ONLY to personalise which articles are shown first.
// It never redirects the visitor (the strategy document says not to rely on automatic IP redirects),
// and the visitor can always change the country manually.
const STORAGE_KEY = "ghs_region_v1";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const RegionContext = createContext(null);

const readCache = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch { return null; }
};
const writeCache = (value) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch { /* storage blocked */ }
};

export function RegionProvider({ children }) {
  const cached = readCache();
  const fresh = cached && (cached.source === "manual" || Date.now() - cached.ts < MAX_AGE);
  const [state, setState] = useState(
    fresh ? { slug: cached.slug, source: cached.source, loading: false } : { slug: "", source: "none", loading: true }
  );

  useEffect(() => {
    if (fresh) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const finish = (code, source) => {
      const slug = COUNTRY_CODE_TO_SLUG[code] || "";
      setState({ slug, source: slug ? source : "none", loading: false });
      writeCache({ slug, source: slug ? source : "none", ts: Date.now() });
    };
    // Free HTTPS/CORS IP lookup. For production traffic, replace with your own backend endpoint or a paid plan.
    fetch("https://ipwho.is/?fields=success,country_code", { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (data?.success === false || !data?.country_code) throw new Error("lookup failed");
        finish(data.country_code, "ip");
      })
      .catch(() => {
        let tz = "";
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* ignore */ }
        finish(timezoneToCode(tz), "timezone");
      })
      .finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); controller.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setRegionSlug = useCallback((slug) => {
    setState({ slug, source: "manual", loading: false });
    writeCache({ slug, source: "manual", ts: Date.now() });
  }, []);

  const value = useMemo(() => ({
    region: countries.find((item) => item.slug === state.slug) || null, // null = Global / unknown
    source: state.source, // "ip" | "timezone" | "manual" | "none"
    loading: state.loading,
    setRegionSlug,
  }), [state, setRegionSlug]);

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export function useRegion() {
  const context = useContext(RegionContext);
  if (!context) throw new Error("useRegion must be used inside RegionProvider.");
  return context;
}
