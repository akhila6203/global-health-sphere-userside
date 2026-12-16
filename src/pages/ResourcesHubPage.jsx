import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  BookOpen,
  FileText,
  GraduationCap,
  ArrowUpRight,
  Loader2,
  Send,
  Filter,
  Download,
  LibraryBig,
  X,
  Image as ImageIcon,
} from "lucide-react";
import {
  getResources,
  getJournals,
  getJournalIssues,
  submitResearch,
  resourceAssetUrl,
  downloadResourceAsset,
  getResourceCollection,
  getResourceThumbnail,
  cleanResourceSpecialty,
  isImageAsset,
} from "../api/resourcesApi";

const shell =
  "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-9 lg:w-[calc(100%-4rem)] max-md:py-6";
const field =
  "w-full rounded-xl border border-[#dce6ec] bg-white px-3.5 py-3 text-sm text-[#19314d] outline-none transition focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";
const types = [
  "Research Article",
  "Review Article",
  "Systematic Review",
  "Case Report",
  "Clinical Guideline",
  "Report",
  "Editorial",
  "Commentary",
  "Expert Opinion",
  "Other",
];

function Cover({ src, label, journal = false }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className="relative h-full min-h-[118px] w-full overflow-hidden rounded-lg bg-[#edf4f6]">
      {!src || failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#edf6f7] to-[#e8eef8] text-[#41617c]">
          {journal ? <BookOpen size={25} /> : <FileText size={25} />}
          <span className="max-w-[85%] text-center text-[9px] font-bold uppercase tracking-[.12em]">
            {label || (journal ? "Journal" : "Research resource")}
          </span>
        </div>
      ) : (
        <img
          src={resourceAssetUrl(src)}
          alt={label || "Resource thumbnail"}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function ResourceCard({ item }) {
  const thumbnail = getResourceThumbnail(item);
  const collection = getResourceCollection(item);
  const specialty = cleanResourceSpecialty(item.specialty);
  const documentUrl =
    item.pdf_url && !isImageAsset(item.pdf_url) ? item.pdf_url : "";
  const [downloadBusy, setDownloadBusy] = useState(false);
  const download = async () => {
    if (!documentUrl) return;
    setDownloadBusy(true);
    try {
      await downloadResourceAsset(
        documentUrl,
        `${(item.slug || "resource").replace(/[^a-z0-9-_]/gi, "-")}.pdf`,
      );
    } catch {
      window.alert("The document could not be downloaded. Please try again.");
    } finally {
      setDownloadBusy(false);
    }
  };
  return (
    <article className="grid min-h-[178px] grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-xl border border-[#e2eaee] bg-white p-3 transition hover:border-[#b9d6dc] hover:shadow-[0_6px_18px_rgba(18,60,140,.05)] sm:grid-cols-[136px_minmax(0,1fr)]">
      <Cover src={thumbnail} label={item.type || "Research resource"} />
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#eaf6f5] px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#087f83]">
            {item.type || "Resource"}
          </span>
          <span className="text-[10px] font-semibold text-[#7b8c9a]">
            {collection === "phd"
              ? "PhD resource"
              : collection === "journals"
                ? "Journal article"
                : "Research library"}
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-snug text-[#19314d] sm:text-base">
          {item.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#5b6e7e]">
          {item.summary ||
            item.abstract ||
            "Open this record to read the publication details and abstract."}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-[10px] text-[#7c8c9a]">
          {item.author_name && <span>{item.author_name}</span>}
          {specialty && <span>{specialty}</span>}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[#edf1f3] pt-2">
  <Link
    to={`/resources/${item.slug}/`}
    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123c8c] hover:text-[#079da7]"
  >
    Read Article
    <ArrowUpRight size={14} />
  </Link>

  {documentUrl && (
    <>
      <a
        href={resourceAssetUrl(documentUrl)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs font-bold text-[#52677a] hover:text-[#079da7]"
      >
        <FileText size={13} />
        View PDF
      </a>

      <button
        type="button"
        disabled={downloadBusy}
        onClick={download}
        className="inline-flex items-center gap-1 text-xs font-bold text-[#52677a] hover:text-[#079da7] disabled:opacity-50"
      >
        <Download size={13} />
        {downloadBusy ? "Downloading…" : "Download PDF"}
      </button>
    </>
  )}
</div>
      </div>
    </article>
  );
}

function JournalCard({ journal, issues = [] }) {
  return (
    <article className="grid min-h-[178px] grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-xl border border-[#e2eaee] bg-white p-3 transition hover:border-[#b9d6dc] hover:shadow-[0_6px_18px_rgba(18,60,140,.05)] sm:grid-cols-[136px_minmax(0,1fr)]">
      <Cover src={journal.cover_url} label="Academic journal" journal />
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#edf2fb] px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#244d86]">
            Journal
          </span>
          {journal.issn && (
            <span className="text-[10px] text-[#7c8c9a]">
              ISSN: {journal.issn}
            </span>
          )}
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-snug text-[#19314d] sm:text-base">
          {journal.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#5b6e7e]">
          {journal.description ||
            journal.scope ||
            "Journal profile and publication information."}
        </p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {issues.slice(0, 2).map((issue) => (
            <span
              key={issue.id}
              className="rounded-md bg-[#f2f6f8] px-2 py-1 text-[10px] font-semibold text-[#52677a]"
            >
              Vol. {issue.volume || "—"} · Issue {issue.issue || "—"} ·{" "}
              {issue.year || "—"}
            </span>
          ))}
          {!issues.length && (
            <span className="text-[10px] text-[#8191a0]">
              No published issues yet
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

const initialForm = (group = "phd") => ({
  title: "",
  abstract: "",
  research_type: "Research Article",
  submission_group: group,
  specialty: "",
  author_name: "",
  qualification: "",
  institution: "",
  department: "",
  co_authors: "",
  supervisor_name: "",
  keywords: "",
  ethics_approval: "",
  conflict_declaration: "",
  consent_to_publish: false,
});

export default function ResourcesHubPage() {
  const [searchParams] = useSearchParams();
  const requestedGroup =
    searchParams.get("submit") === "journal" ? "journal" : "phd";
  const [resources, setResources] = useState([]);
  const [journals, setJournals] = useState([]);
  const [journalIssues, setJournalIssues] = useState({});
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeView, setActiveView] = useState(
    requestedGroup === "journal" ? "journals" : "phd",
  );
  const [type, setType] = useState("All types");
  const [journalFilter, setJournalFilter] = useState("All journals");
  const [submissionOpen, setSubmissionOpen] = useState(
    searchParams.has("submit"),
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState(() => initialForm(requestedGroup));

  useEffect(() => {
    let active = true;
    Promise.all([getResources(), getJournals()])
      .then(async ([resourceRows, journalRows]) => {
        const pairs = await Promise.all(
          journalRows.map(async (journal) => [
            journal.id,
            await getJournalIssues(journal.id).catch(() => []),
          ]),
        );
        if (!active) return;
        setResources(resourceRows);
        setJournals(journalRows);
        setJournalIssues(Object.fromEntries(pairs));
      })
      .catch((e) => {
        if (active)
          setError(
            e?.response?.data?.message ||
              "Research resources could not be loaded. Please try again later.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const group = searchParams.get("submit");
    if (group === "phd" || group === "journal") {
      setActiveView(group === "phd" ? "phd" : "journals");
      setForm(initialForm(group));
      setSubmissionOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreview("");
      return;
    }
    const preview = URL.createObjectURL(thumbnail);
    setThumbnailPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [thumbnail]);

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      const group = getResourceCollection(r);
      const viewMatch =
        activeView === "all" ||
        (activeView === "phd" && group === "phd") ||
        (activeView === "journals" && group === "journals") ||
        (activeView === "resources" && group === "general");
      const typeMatch = type === "All types" || r.type === type;
      const searchMatch =
        !q ||
        `${r.title} ${r.summary || ""} ${r.abstract || ""} ${r.author_name || ""} ${r.keywords || ""} ${r.specialty || ""} ${r.category || ""}`
          .toLowerCase()
          .includes(q);
      return viewMatch && typeMatch && searchMatch;
    });
  }, [resources, query, type, activeView]);

  const filteredJournals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return journals.filter((j) => {
      const searchMatch =
        !q ||
        `${j.title} ${j.description || ""} ${j.scope || ""} ${j.issn || ""}`
          .toLowerCase()
          .includes(q);
      const issues = journalIssues[j.id] || [];
      const filterMatch =
        journalFilter === "All journals" ||
        (journalFilter === "With published issues" && issues.length > 0) ||
        (journalFilter === "ISSN available" && Boolean(j.issn));
      return searchMatch && filterMatch;
    });
  }, [journals, query, journalFilter, journalIssues]);

  const visibleCount =
    filteredResources.length +
    (activeView === "all" || activeView === "journals"
      ? filteredJournals.length
      : 0);
  const openSubmission = (
    group = activeView === "journals" ? "journal" : "phd",
  ) => {
    setForm(initialForm(group));
    setThumbnail(null);
    setFiles([]);
    setNotice("");
    setError("");
    setSubmissionOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "submission_group") return;
        if (key === "specialty") {
          const marker =
            form.submission_group === "phd"
              ? "[PhD Resource]"
              : "[Journal Article]";
          fd.append(
            "specialty",
            `${marker}${value.trim() ? ` ${value.trim()}` : ""}`,
          );
        } else
          fd.append(
            key,
            typeof value === "boolean" ? (value ? "1" : "0") : value,
          );
      });
      // Keep the manuscript first so the existing backend stores it as pdf_url.
      // Append the image afterwards; the published supporting_files list is used for the thumbnail.
      files.forEach((file) => fd.append("files", file));
      if (thumbnail) fd.append("files", thumbnail);
      const result = await submitResearch(fd);
      setNotice(
        result.message ||
          "Your submission has been received. It will appear here after editorial approval and publication.",
      );
      setForm(initialForm(form.submission_group));
      setThumbnail(null);
      setFiles([]);
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          "Submission failed. Please check the details and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const clearFilters = () => {
    setQuery("");
    setType("All types");
    setJournalFilter("All journals");
  };
  const groupName =
    form.submission_group === "phd" ? "PhD Resource" : "Journal Resource";

  return (
    <main className={shell}>
      <header className="mb-7 border-b border-[#e5edf0] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6e8293]">
          <Link to="/" className="hover:text-[#079da7]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#123c8c]">Research & Resources</span>
        </div>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
  <div className="w-full text-left">
    <p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#079da7]">
      Global Health Sphere · Knowledge Library
    </p>

    <h1 className="mt-2 block w-full text-left text-3xl font-extrabold leading-tight text-[#123c8c] md:text-4xl">
      {activeView === "journals"
        ? "Journal Resources"
        : activeView === "phd"
          ? "PhD Resources"
          : "Research & Resources"}
    </h1>

    <p className="mt-2 max-w-3xl text-left text-sm leading-7 text-[#52677a] md:text-base">
      Browse published research, journal articles and academic resources.
      New contributions appear only after editorial approval.
    </p>
  </div>

  <button
    onClick={() => openSubmission()}
    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#123c8c] px-4 py-3 text-sm font-extrabold text-white hover:bg-[#0d2d69]"
  >
    <Send size={16} />
    Submit {activeView === "journals" ? "journal article" : "PhD resource"}
  </button>
</div>
      </header>

      <section id="library" className="scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="!text-left text-2xl font-extrabold text-[#123c8c]">
              Browse library
            </h2>
            <p className="mt-1 text-sm text-[#6b7c8c]">
              Search by title, author, specialty or publication type.
            </p>
          </div>
          <span className="rounded-lg border border-[#dce6ec] bg-white px-3 py-1.5 text-xs font-bold text-[#52677a]">
            {visibleCount} visible
          </span>
        </div>
        <div className="rounded-xl border border-[#e1e9ed] bg-white p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap gap-2 border-b border-[#edf1f3] pb-3">
            {[
              ["all", "All library"],
              ["phd", "PhD resources"],
              ["journals", "Journal resources"],
              ["resources", "Other resources"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveView(key)}
                className={`rounded-lg px-3 py-2 text-xs font-bold ${activeView === key ? "bg-[#123c8c] text-white" : "text-[#52677a] hover:bg-[#f1f6f8]"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_230px]">
            <label className="relative block">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#079da7]"
              />
              <input
                className={`${field} pl-10`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, author, subject or ISSN…"
              />
            </label>
            <label className="relative block">
              <Filter
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#079da7]"
              />
              <select
                className={`${field} appearance-none pl-10`}
                value={activeView === "journals" ? journalFilter : type}
                onChange={(e) =>
                  activeView === "journals"
                    ? setJournalFilter(e.target.value)
                    : setType(e.target.value)
                }
              >
                {activeView === "journals"
                  ? [
                      "All journals",
                      "With published issues",
                      "ISSN available",
                    ].map((v) => <option key={v}>{v}</option>)
                  : ["All types", ...types].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8191a0]">
            <span>Published records only</span>
            <button onClick={clearFilters} className="font-bold text-[#123c8c]">
              Clear filters <X size={13} className="inline" />
            </button>
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-[#079da7]" />
          </div>
        ) : error ? (
          <div className="my-5 rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredResources.map((item) => (
                <ResourceCard key={`resource-${item.id}`} item={item} />
              ))}
              {(activeView === "all" || activeView === "journals") &&
                filteredJournals.map((journal) => (
                  <JournalCard
                    key={`journal-${journal.id}`}
                    journal={journal}
                    issues={journalIssues[journal.id] || []}
                  />
                ))}
            </div>
            {visibleCount === 0 && (
              <div className="mt-5 rounded-xl border border-dashed border-[#cbd9df] bg-white px-5 py-12 text-center">
                <LibraryBig className="mx-auto text-[#079da7]" size={30} />
                <h3 className="mt-3 font-extrabold text-[#19314d]">
                  No published items found
                </h3>
                <p className="mt-1 text-sm text-[#718292]">
                  Try another search or submit a contribution for editorial
                  review.
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-3 text-sm font-extrabold text-[#123c8c]"
                >
                  Clear search and filters
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="mt-7 flex flex-col gap-3 rounded-xl border border-[#dce9ed] bg-[#f6fafb] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <GraduationCap size={25} className="shrink-0 text-[#079da7]" />
          <div>
            <h2 className="text-base font-extrabold text-[#123c8c]">
              Contribute to the research library
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#5b6e7e]">
              Choose the relevant section first. Every submission is reviewed
              before it becomes public.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openSubmission("phd")}
            className="rounded-lg bg-[#123c8c] px-3 py-2 text-xs font-bold text-white"
          >
            Submit PhD resource
          </button>
          <button
            onClick={() => openSubmission("journal")}
            className="rounded-lg border border-[#cbd9e1] bg-white px-3 py-2 text-xs font-bold text-[#123c8c]"
          >
            Submit journal article
          </button>
        </div>
      </section>

      {submissionOpen && (
        <div
          className="fixed inset-0 z-[100] bg-[#10243b]/35"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSubmissionOpen(false);
          }}
        >
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-[620px] flex-col bg-white shadow-2xl animate-[slideIn_.25s_ease-out]">
            <div className="flex items-start justify-between gap-3 border-b border-[#e5edf0] px-5 py-4 sm:px-7">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#079da7]">
                  Editorial submission
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#123c8c]">
                  Submit {groupName}
                </h2>
                <p className="mt-1 text-xs text-[#6b7c8c]">
                  This form is for{" "}
                  {form.submission_group === "phd"
                    ? "PhD scholars and research students"
                    : "journal article contributors"}
                  . It remains private until approved and published.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmissionOpen(false)}
                className="rounded-lg p-2 text-[#607487] hover:bg-[#f1f5f7]"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form
              onSubmit={submit}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-7"
            >
              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                  {error}
                </p>
              )}
              {notice && (
                <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">
                  {notice}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["title", "Title *"],
                  ["author_name", "Lead author name *"],
                  ["qualification", "Qualification"],
                  ["institution", "University / institution"],
                  ["department", "Department"],
                  ["co_authors", "Co-authors"],
                  ["supervisor_name", "Supervisor / principal investigator"],
                  ["specialty", "Research area / specialty"],
                  ["keywords", "Keywords (comma-separated)"],
                ].map(([key, label]) => (
                  <label key={key} className="text-xs font-bold text-[#34445d]">
                    {label}
                    <input
                      required={key === "title" || key === "author_name"}
                      className={`${field} mt-1`}
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  </label>
                ))}
              </div>
              <label className="block text-xs font-bold text-[#34445d]">
                Publication type
                <select
                  className={`${field} mt-1`}
                  value={form.research_type}
                  onChange={(e) =>
                    setForm({ ...form, research_type: e.target.value })
                  }
                >
                  {types.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-[#34445d]">
                Abstract / description
                <textarea
                  rows={4}
                  className={`${field} mt-1`}
                  value={form.abstract}
                  onChange={(e) =>
                    setForm({ ...form, abstract: e.target.value })
                  }
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-[#34445d]">
                  Ethics approval information
                  <textarea
                    rows={2}
                    className={`${field} mt-1`}
                    value={form.ethics_approval}
                    onChange={(e) =>
                      setForm({ ...form, ethics_approval: e.target.value })
                    }
                  />
                </label>
                <label className="text-xs font-bold text-[#34445d]">
                  Conflict-of-interest declaration
                  <textarea
                    rows={2}
                    className={`${field} mt-1`}
                    value={form.conflict_declaration}
                    onChange={(e) =>
                      setForm({ ...form, conflict_declaration: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="rounded-lg border border-dashed border-[#dce6ec] p-3 text-xs font-bold text-[#34445d]">
                  <span className="flex items-center gap-2">
                    <ImageIcon size={15} /> Thumbnail image
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="mt-2 block w-full text-[11px]"
                    onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                  />
                  {thumbnailPreview && (
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="mt-2 h-24 w-full rounded-md object-cover"
                    />
                  )}
                </label>
                <label className="rounded-lg border border-dashed border-[#dce6ec] p-3 text-xs font-bold text-[#34445d]">
                  Manuscript / supporting files
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                    className="mt-2 block w-full text-[11px]"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                  <span className="mt-1 block font-normal text-[#8191a0]">
                    {files.length
                      ? `${files.length} file(s) selected`
                      : "PDF, Word, PowerPoint or Excel"}
                  </span>
                </label>
              </div>
              <label className="flex items-start gap-2 text-xs leading-5 text-[#34445d]">
                <input
                  required
                  type="checkbox"
                  checked={form.consent_to_publish}
                  onChange={(e) =>
                    setForm({ ...form, consent_to_publish: e.target.checked })
                  }
                  className="mt-1"
                />
                <span>
                  I confirm that the information is accurate and consent to
                  editorial review and consideration for publication.
                </span>
              </label>
              <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#edf1f3] bg-white py-3">
                <button
                  type="button"
                  onClick={() => setSubmissionOpen(false)}
                  className="rounded-lg border border-[#dce6ec] px-4 py-2.5 text-xs font-bold text-[#52677a]"
                >
                  Cancel
                </button>
                <button
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#123c8c] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Send size={14} />
                  )}{" "}
                  Submit for review
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </main>
  );
}
