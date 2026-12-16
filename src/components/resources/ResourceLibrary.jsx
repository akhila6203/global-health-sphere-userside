import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Loader2,
  BookOpen,
  FileText,
  ArrowUpRight,
  Send,
  X,
  Lock,
  Plus,
  LibraryBig,
  Image as ImageIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  getResources,
  getResourceCollection,
  getResourceThumbnail,
  resourceAssetUrl,
  cleanResourceSpecialty,
  submitResearch,
} from "../../api/resourcesApi";
import { dummyResources, USE_DUMMY_RESOURCES } from "../../data/resourceDummy";
import {
  RESOURCE_CONFIG,
  RESOURCE_TABS,
  RESOURCE_TYPES,
  ResourceHero,
  ResourceTabs,
  shell,
} from "./ResourceHeader";

const PAGE_SIZE = 9;
const field =
  "w-full rounded-lg border border-[#dce6ec] bg-white px-3.5 py-2.5 text-sm text-[#19314d] outline-none transition focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";
const gradients = [
  "from-[#e5f8f5] to-[#edf2ff]",
  "from-[#edf2ff] to-[#e8f6ef]",
  "from-[#eaf6f5] to-[#e8eef8]",
];

/* -------------------------------- CARD -------------------------------- */
function ResourceCard({ item, config, index }) {
  const [failed, setFailed] = useState(false);
  const image = getResourceThumbnail(item);
  const specialty = cleanResourceSpecialty(item.specialty);
  const detailPath = `/resources/${item.slug}/`;
  const institution = item.author_institution || item.institution;
  const meta = [item.author_name, institution].filter(Boolean).join(" · ");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e4edf0] bg-white transition hover:-translate-y-0.5 hover:border-[#b9d6dc] hover:shadow-[0_10px_26px_rgba(18,60,140,.08)]">
      <Link to={detailPath} aria-label={item.title} className="relative block aspect-[16/9] overflow-hidden bg-[#edf4f6]">
        {image && !failed ? (
          <img
            src={resourceAssetUrl(image)}
            alt={item.title}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br ${gradients[index % gradients.length]} text-[#41617c]`}>
            {config.marker === "[PhD Resource]" ? <FileText size={30} /> : <BookOpen size={30} />}
            <span className="text-[10px] font-bold uppercase tracking-[.14em]">{item.type || config.title}</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="line-clamp-1 text-[11px] font-bold uppercase tracking-wide text-[#079da7]">
          {specialty || item.type || "Research"}
        </p>
        <h3 className="mt-1.5 line-clamp-2 text-base font-extrabold leading-snug text-[#19314d] transition group-hover:text-[#079da7]">
          <Link to={detailPath}>{item.title}</Link>
        </h3>
        {/* short description: max 3 lines then ... */}
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#5b6e7e]">
          {item.summary || item.abstract || "Open this record to read the full details."}
        </p>
        {meta && <p className="mt-3 line-clamp-1 text-xs text-[#7c8c9a]">{meta}</p>}
        <div className="mt-auto pt-4">
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#123c8c] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#079da7]"
          >
            {config.cardButton} <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

/* ------------------------ ADD POPUP (top-right) ------------------------ */
const emptyForm = {
  title: "",
  author_name: "",
  institution: "",
  specialty: "",
  research_type: "Research Article",
  abstract: "",
  consent_to_publish: false,
};

function AddPopup({ open, onClose, config }) {
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (!thumbnail) return setPreview("");
    const url = URL.createObjectURL(thumbnail);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnail]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "specialty") {
          // marker decides which page the item appears on
          fd.append("specialty", `${config.marker}${value.trim() ? ` ${value.trim()}` : ""}`);
        } else {
          fd.append(key, typeof value === "boolean" ? (value ? "1" : "0") : value);
        }
      });
      if (file) fd.append("files", file); // document first
      if (thumbnail) fd.append("files", thumbnail);
      const result = await submitResearch(fd);
      setNotice(result?.message || "Submitted for review. It will appear here after approval.");
      setForm(emptyForm);
      setThumbnail(null);
      setFile(null);
    } catch (e) {
      setError(e?.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[105] bg-[#10243b]/25" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-label={config.drawerTitle}
        className="fixed right-3 top-24 z-[110] flex max-h-[calc(100vh-7rem)] w-[min(calc(100vw-1.5rem),440px)] flex-col overflow-hidden rounded-2xl border border-[#dce8ed] bg-white shadow-[0_20px_50px_rgba(15,42,82,0.25)] sm:right-6 sm:top-28 lg:right-10"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#e5edf0] bg-[#f6fafb] px-5 py-4">
          <div>
            <h2 className="!text-left text-lg font-extrabold text-[#123c8c]">{config.drawerTitle}</h2>
            <p className="mt-0.5 text-xs text-[#6b7c8c]">Shown publicly only after editorial approval.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-[#607487] hover:bg-white">
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {error && <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          {notice && <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">{notice}</p>}

          <label className="block text-xs font-bold text-[#34445d]">
            Title *
            <input required className={`${field} mt-1`} value={form.title} onChange={(e) => update("title", e.target.value)} />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-[#34445d]">
              Your name *
              <input required className={`${field} mt-1`} value={form.author_name} onChange={(e) => update("author_name", e.target.value)} />
            </label>
            <label className="text-xs font-bold text-[#34445d]">
              Institution
              <input className={`${field} mt-1`} value={form.institution} onChange={(e) => update("institution", e.target.value)} />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-[#34445d]">
              Topic / research area
              <input className={`${field} mt-1`} value={form.specialty} onChange={(e) => update("specialty", e.target.value)} />
            </label>
            <label className="text-xs font-bold text-[#34445d]">
              Type
              <select className={`${field} mt-1`} value={form.research_type} onChange={(e) => update("research_type", e.target.value)}>
                {[...RESOURCE_TYPES, "Other"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs font-bold text-[#34445d]">
            Short description
            <textarea rows={3} className={`${field} mt-1`} value={form.abstract} onChange={(e) => update("abstract", e.target.value)} />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="rounded-lg border border-dashed border-[#dce6ec] p-3 text-xs font-bold text-[#34445d]">
              <span className="flex items-center gap-2"><ImageIcon size={14} /> Thumbnail</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-[11px]" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
              {preview && <img src={preview} alt="Thumbnail preview" className="mt-2 h-16 w-full rounded-md object-cover" />}
            </label>
            <label className="rounded-lg border border-dashed border-[#dce6ec] p-3 text-xs font-bold text-[#34445d]">
              <span className="flex items-center gap-2"><FileText size={14} /> PDF (optional)</span>
              <input type="file" accept=".pdf" className="mt-2 block w-full text-[11px]" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
          </div>

          <label className="flex items-start gap-2 text-xs leading-5 text-[#34445d]">
            <input required type="checkbox" checked={form.consent_to_publish} onChange={(e) => update("consent_to_publish", e.target.checked)} className="mt-1" />
            <span>I confirm the information is accurate and agree to editorial review.</span>
          </label>

          <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#edf1f3] bg-white pt-3">
            <button type="button" onClick={onClose} className="rounded-lg border border-[#dce6ec] px-4 py-2 text-xs font-bold text-[#52677a]">
              Close
            </button>
            <button disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-[#123c8c] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#079da7] disabled:opacity-60">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={14} />} Submit
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

/* --------------------------------- PAGE --------------------------------- */
export default function ResourceLibrary({ collection = "phd" }) {
  const config = RESOURCE_CONFIG[collection] || RESOURCE_CONFIG.phd;
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("View all");
  const [topic, setTopic] = useState("All");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [popupOpen, setPopupOpen] = useState(false);

  // tab can come from the details page: ?type=Review%20Article
  useEffect(() => {
    const wanted = params.get("type");
    setTab(RESOURCE_TABS.includes(wanted) ? wanted : "View all");
    setTopic("All");
    setQuery("");
  }, [collection, params]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getResources()
      .catch(() => [])
      .then((rows) => {
        if (!active) return;
        const live = rows.filter((row) => getResourceCollection(row) === collection);
        const dummy = USE_DUMMY_RESOURCES
          ? dummyResources.filter((row) => getResourceCollection(row) === collection)
          : [];
        setItems(live.length ? live : dummy);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [collection]);

  useEffect(() => setVisible(PAGE_SIZE), [query, tab, topic]);

  const topics = useMemo(
    () => ["All", ...new Set(items.map((i) => cleanResourceSpecialty(i.specialty)).filter(Boolean))],
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const typeOk = tab === "View all" || item.type === tab;
      const topicOk = topic === "All" || cleanResourceSpecialty(item.specialty) === topic;
      const text = `${item.title} ${item.summary || ""} ${item.abstract || ""} ${item.author_name || ""} ${item.keywords || ""} ${item.specialty || ""}`.toLowerCase();
      return typeOk && topicOk && (!q || text.includes(q));
    });
  }, [items, query, tab, topic]);

  const handleAdd = () =>
    user
      ? setPopupOpen(true)
      : navigate(`/login/?redirect=${encodeURIComponent(location.pathname)}`); // login required

  const clearAll = () => {
    setQuery("");
    setTab("View all");
    setTopic("All");
  };

  return (
    <main>
      <ResourceHero config={config} />
      <ResourceTabs config={config} active={tab} onChange={setTab} />

      <div className={`${shell} grid gap-6 py-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10 lg:py-10`}>
        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div>
            <label htmlFor="resource-search" className="mb-2 block text-sm font-semibold text-[#19314d]">Search</label>
            <div className="relative">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#079da7]" />
              <input id="resource-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={config.searchPlaceholder} className={`${field} pl-10`} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-[#19314d]">Filter</p>
            <div className="flex flex-wrap gap-2">
              {topics.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setTopic(name)}
                  className={`rounded-md px-3 py-2 text-sm transition ${
                    topic === name ? "bg-[#123c8c] font-semibold text-white" : "bg-[#f1f4f5] text-[#34445d] hover:bg-[#e3eef0] hover:text-[#079da7]"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="!text-left text-xl font-normal text-[#19314d] md:text-2xl">{tab === "View all" ? config.title : tab}</h2>
              <p className="mt-0.5 text-xs text-[#8191a0]">{filtered.length} visible</p>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-2 rounded-lg bg-[#123c8c] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#079da7]"
            >
              {user ? <Plus size={16} /> : <Lock size={14} />} {config.addLabel}
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#079da7]" /></div>
          ) : filtered.length ? (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filtered.slice(0, visible).map((item, index) => (
                  <ResourceCard key={item.id || item.slug} item={item} config={config} index={index} />
                ))}
              </div>
              {visible < filtered.length && (
                <div className="mt-8 flex justify-center">
                  <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="rounded-lg border border-[#123c8c] px-6 py-2.5 text-sm font-extrabold text-[#123c8c] transition hover:bg-[#123c8c] hover:text-white">
                    Load more
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-[#cbd9df] bg-white px-5 py-12 text-center">
              <LibraryBig className="mx-auto text-[#079da7]" size={30} />
              <h3 className="mt-3 font-extrabold text-[#19314d]">No resources found</h3>
              <p className="mt-1 text-sm text-[#718292]">Try another search, type or filter.</p>
              <button type="button" onClick={clearAll} className="mt-3 text-sm font-extrabold text-[#123c8c]">Clear search and filters</button>
            </div>
          )}
        </section>
      </div>

      <AddPopup open={popupOpen} onClose={() => setPopupOpen(false)} config={config} />
    </main>
  );
}
