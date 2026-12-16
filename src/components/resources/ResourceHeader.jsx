import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

/* ------------------------------------------------------------------
   Shared by the list pages AND the details page, so the top section
   (breadcrumb + headline + subscribe + type tabs) is always identical.
------------------------------------------------------------------- */
export const RESOURCE_CONFIG = {
  phd: {
    path: "/phd-resources/",
    marker: "[PhD Resource]",
    title: "PhD Resources",
    headline: "Research resources for PhD scholars.",
    intro:
      "Get thoughtful research articles, methodology guides and scholar contributions delivered straight to your inbox.",
    addLabel: "Add PhD resource",
    cardButton: "Find out more",
    searchPlaceholder: "Search PhD resources…",
    drawerTitle: "Add a PhD resource",
  },
  journals: {
    path: "/resources/",
    marker: "[Journal Article]",
    title: "Journal Resources",
    headline: "Stay ahead of what's changing in health research.",
    intro:
      "Get journal articles, reviews and practical insights from published health research delivered straight to your inbox.",
    addLabel: "Add journal article",
    cardButton: "Read article",
    searchPlaceholder: "Search journal articles…",
    drawerTitle: "Add a journal article",
  },
};

// Same fixed tabs on PhD + Journal pages (not built from data)
export const RESOURCE_TYPES = [
  "Research Article",
  "Review Article",
  "Systematic Review",
  "Case Report",
  "Clinical Guideline",
  "Report",
];
export const RESOURCE_TABS = ["View all", ...RESOURCE_TYPES];

export const shell = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)]";
const hideScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const SUBSCRIBERS_KEY = "ghs_resource_subscribers";

/* ------------------------------ SUBSCRIBE ------------------------------ */
function SubscribeBox() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user?.email) return;
    setEmail((current) => current || user.email);
    try {
      const list = JSON.parse(localStorage.getItem(SUBSCRIBERS_KEY) || "[]");
      if (list.includes(user.email)) setDone(true);
    } catch {
      /* ignore */
    }
  }, [user]);

  const submit = (event) => {
    event.preventDefault();
    if (!user) {
      // login is required to subscribe
      navigate(`/login/?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const value = email.trim();
    if (!value) return;
    try {
      const list = JSON.parse(localStorage.getItem(SUBSCRIBERS_KEY) || "[]");
      if (!list.includes(value)) localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify([...list, value]));
    } catch {
      /* ignore */
    }
    // TODO: call your newsletter / subscribe API here.
    setDone(true);
  };

  if (done) {
    return (
      <p className="rounded-xl border border-[#cfe8e4] bg-[#effafa] p-4 text-sm font-semibold text-[#123c8c]">
        Thank you! You are subscribed to resource updates.
      </p>
    );
  }

  return (
    <div>
      <form onSubmit={submit} noValidate className="flex w-full overflow-hidden rounded-lg border border-[#123c8c] bg-white">
        <label htmlFor="resource-subscribe-email" className="sr-only">Email address</label>
        <input
          id="resource-subscribe-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="min-w-0 flex-1 border-0 px-4 py-3 text-sm text-[#172a43] outline-none placeholder:text-[#8394a3]"
        />
        <button type="submit" className="shrink-0 bg-[#123c8c] px-5 text-sm font-extrabold text-white transition hover:bg-[#079da7] sm:px-7">
          Subscribe
        </button>
      </form>
      {!user && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#6b7c8c]">
          <Lock size={12} /> Login is required to subscribe.
        </p>
      )}
    </div>
  );
}

/* --------------------------------- HERO --------------------------------- */
export function ResourceHero({ config, crumb }) {
  return (
    <section className="bg-white py-8 md:py-12">
      <div className={`${shell} grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-12`}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6e8293]">
            <Link to="/" className="hover:text-[#079da7]">Home</Link>
            <span>/</span>
            {crumb ? (
              <>
                <Link to={config.path} className="hover:text-[#079da7]">{config.title}</Link>
                <span>/</span>
                <span className="max-w-[240px] truncate text-[#123c8c]">{crumb}</span>
              </>
            ) : (
              <span className="text-[#123c8c]">{config.title}</span>
            )}
          </div>
          <h1 className="mt-3 !text-left text-3xl font-light leading-tight text-[#123c8c] md:text-4xl lg:text-[44px]">
            {config.headline}
          </h1>
          <p className="mt-3 max-w-xl text-left text-sm leading-6 text-[#52677a] md:text-base">{config.intro}</p>
        </div>
        <SubscribeBox />
      </div>
    </section>
  );
}

/* --------------------------------- TABS --------------------------------- */
// List page: pass `active` + `onChange` (buttons).
// Details page: pass nothing (tabs are links back to the list, filtered by type).
export function ResourceTabs({ config, active, onChange }) {
  const base = "shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-semibold transition";
  const idle = "text-[#34445d] hover:bg-white hover:text-[#079da7]";
  return (
    <nav aria-label={`${config.title} types`} className="border-y border-[#e5edf0] bg-[#f4f8f9]">
      <div className={`${shell} flex gap-1 overflow-x-auto py-3 ${hideScrollbar}`}>
        {RESOURCE_TABS.map((name) =>
          onChange ? (
            <button
              key={name}
              type="button"
              onClick={() => onChange(name)}
              className={`${base} ${active === name ? "bg-[#123c8c] text-white" : idle}`}
            >
              {name}
            </button>
          ) : (
            <Link
              key={name}
              to={name === "View all" ? config.path : `${config.path}?type=${encodeURIComponent(name)}`}
              className={`${base} ${idle}`}
            >
              {name}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
