
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import { Search, Loader2, BookOpen, ArrowUpRight, Send, X, Image as ImageIcon } from "lucide-react";
import CommunityBoard from "../components/community/CommunityBoard";
import { countries } from "../data/countries";
import { countryDetails, globalSource } from "../data/countrySources";
import { evaluationTips } from "../data/resources";
import { getResources, getResourceCollection, getResourceThumbnail, resourceAssetUrl, cleanResourceSpecialty, submitResearch } from "../api/resourcesApi";

const shell = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7";
const h2 = "mb-4 text-left text-xl font-extrabold text-[#123c8c] md:text-2xl";
const field = "w-full rounded-xl border border-[#dce6ec] bg-white px-3.5 py-3 text-sm text-[#19314d] outline-none focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";

function useCommunityScroll() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#community") setTimeout(() => document.getElementById("community")?.scrollIntoView({ behavior: "smooth" }), 150);
  }, [hash]);
}

function LinkCard({ name, url, text }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col rounded-2xl border border-[#e4edf0] bg-white p-5 transition hover:border-[#b9d6dc] hover:shadow-[0_8px_22px_rgba(18,60,140,.06)]">
      <span className="flex items-center justify-between gap-2 text-base font-extrabold text-[#1a2b43]">{name}<OpenInNewRoundedIcon sx={{ fontSize: 18 }} className="shrink-0 text-[#079da7]" /></span>
      {text && <span className="mt-2 text-sm leading-6 text-[#52677a]">{text}</span>}
    </a>
  );
}

function PublishedPhdCard({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = getResourceThumbnail(item);
  const specialty = cleanResourceSpecialty(item.specialty);
  return (
    <article className="grid min-h-[178px] grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-xl border border-[#e2eaee] bg-white p-3 transition hover:border-[#b9d6dc] hover:shadow-[0_6px_18px_rgba(18,60,140,.05)] sm:grid-cols-[136px_minmax(0,1fr)]">
      <div className="relative min-h-[118px] overflow-hidden rounded-lg bg-gradient-to-br from-[#edf6f7] to-[#e8eef8]">
        {image && !imageFailed ? <img src={resourceAssetUrl(image)} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={() => setImageFailed(true)}/> : <div className="flex h-full min-h-[118px] flex-col items-center justify-center gap-2 text-[#54718a]"><BookOpen size={25}/><span className="text-[9px] font-bold uppercase tracking-widest">PhD resource</span></div>}
      </div>
      <div className="flex min-w-0 flex-col"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#eaf6f5] px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#087f83]">{item.type || "Research resource"}</span>{specialty && <span className="text-[10px] text-[#7b8c9a]">{specialty}</span>}</div><h3 className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-snug text-[#19314d] sm:text-base">{item.title}</h3><p className="mt-1 line-clamp-2 text-xs leading-5 text-[#5b6e7e]">{item.summary || item.abstract || "Open this published research resource for its full details."}</p><div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#edf1f3] pt-2"><span className="text-[10px] text-[#82909c]">{item.author_name || "Global Health Sphere"}</span><Link to={`/resources/${item.slug}/`} className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123c8c] hover:text-[#079da7]">Read more <ArrowUpRight size={14}/></Link></div></div>
    </article>
  );
}


function PhdSubmissionDrawer({ open, onClose }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({ title: "", author_name: "", qualification: "", institution: "", department: "", co_authors: "", supervisor_name: "", specialty: "", keywords: "", research_type: "Research Article", abstract: "", ethics_approval: "", conflict_declaration: "", consent_to_publish: false });
  useEffect(() => {
    if (!thumbnail) { setThumbnailPreview(""); return; }
    const previewUrl = URL.createObjectURL(thumbnail);
    setThumbnailPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [thumbnail]);
  if (!open) return null;
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key === "specialty" ? key : key, key === "specialty" ? `[PhD Resource]${value ? ` ${value}` : ""}` : typeof value === "boolean" ? (value ? "1" : "0") : value));
      // Manuscript first for the existing pdf_url field; thumbnail follows as a supporting image.
      files.forEach((file) => fd.append("files", file));
      if (thumbnail) fd.append("files", thumbnail);
      const result = await submitResearch(fd);
      setNotice(result.message || "Your PhD resource has been submitted for editorial review. It will appear after approval and publication.");
      setForm({ title: "", author_name: "", qualification: "", institution: "", department: "", co_authors: "", supervisor_name: "", specialty: "", keywords: "", research_type: "Research Article", abstract: "", ethics_approval: "", conflict_declaration: "", consent_to_publish: false });
      setThumbnail(null); setFiles([]);
    } catch (e) { setError(e?.response?.data?.message || "Submission failed. Please try again."); }
    finally { setBusy(false); }
  };
  return <div className="fixed inset-0 z-[110] bg-[#10243b]/35" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><aside className="absolute right-0 top-0 flex h-full w-full max-w-[600px] flex-col bg-white shadow-2xl">
    <div className="flex items-start justify-between gap-3 border-b border-[#e5edf0] px-5 py-4 sm:px-7"><div><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#079da7]">PhD scholar contribution</p><h2 className="mt-1 text-xl font-extrabold text-[#123c8c]">Submit a PhD Resource</h2><p className="mt-1 text-xs text-[#6b7c8c]">Only approved and published submissions become visible in this library.</p></div><button type="button" onClick={onClose} className="rounded-lg p-2 text-[#607487] hover:bg-[#f1f5f7]"><X size={20}/></button></div>
    <form onSubmit={submit} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-7">{error && <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}{notice && <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">{notice}</p>}
      <div className="grid gap-3 sm:grid-cols-2">{[["title","Resource title *"],["author_name","Your name *"],["qualification","Qualification"],["institution","University / institution"],["department","Department"],["co_authors","Co-authors"],["supervisor_name","Supervisor name"],["specialty","Research area"],["keywords","Keywords"]].map(([key,label]) => <label key={key} className="text-xs font-bold text-[#34445d]">{label}<input required={key === "title" || key === "author_name"} className={`${field} mt-1`} value={form[key]} onChange={(e) => update(key,e.target.value)}/></label>)}</div>
      <label className="block text-xs font-bold text-[#34445d]">Resource type<select className={`${field} mt-1`} value={form.research_type} onChange={(e) => update("research_type",e.target.value)}>{["Research Article","Review Article","Systematic Review","Case Report","Clinical Guideline","Report","Other"].map((v) => <option key={v}>{v}</option>)}</select></label>
      <label className="block text-xs font-bold text-[#34445d]">Abstract / description<textarea rows={4} className={`${field} mt-1`} value={form.abstract} onChange={(e) => update("abstract",e.target.value)}/></label>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-[#34445d]">Ethics approval<textarea rows={2} className={`${field} mt-1`} value={form.ethics_approval} onChange={(e) => update("ethics_approval",e.target.value)}/></label><label className="text-xs font-bold text-[#34445d]">Conflict of interest<textarea rows={2} className={`${field} mt-1`} value={form.conflict_declaration} onChange={(e) => update("conflict_declaration",e.target.value)}/></label></div>
      <div className="grid gap-3 sm:grid-cols-2"><label className="rounded-lg border border-dashed border-[#dce6ec] p-3 text-xs font-bold text-[#34445d]"><span className="flex items-center gap-2"><ImageIcon size={15}/> Thumbnail image</span><input type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-[11px]" onChange={(e) => setThumbnail(e.target.files?.[0] || null)}/>{thumbnailPreview && <img src={thumbnailPreview} alt="Thumbnail preview" className="mt-2 h-20 w-full rounded-md object-cover"/>}</label><label className="rounded-lg border border-dashed border-[#dce6ec] p-3 text-xs font-bold text-[#34445d]">Manuscript / supporting files<input type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx" className="mt-2 block w-full text-[11px]" onChange={(e) => setFiles(Array.from(e.target.files || []))}/><span className="mt-1 block text-[10px] font-normal text-[#718292]">{files.length ? `${files.length} file(s) selected` : "PDF, Word, PowerPoint or Excel"}</span></label></div>
      <label className="flex items-start gap-2 text-xs leading-5 text-[#34445d]"><input required type="checkbox" checked={form.consent_to_publish} onChange={(e) => update("consent_to_publish",e.target.checked)} className="mt-1"/><span>I confirm the information is accurate and consent to editorial review.</span></label>
      <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#edf1f3] bg-white py-3"><button type="button" onClick={onClose} className="rounded-lg border border-[#dce6ec] px-4 py-2.5 text-xs font-bold text-[#52677a]">Close</button><button disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-[#123c8c] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-60">{busy ? <Loader2 size={15} className="animate-spin"/> : <Send size={14}/>} Submit for review</button></div>
    </form></aside></div>;
}

// Route: /phd-resources/
export function PhdResourcesPage() {
  useCommunityScroll();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All types");
  const [submissionOpen, setSubmissionOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getResources().then((rows) => { if (active) setResources(rows.filter((item) => getResourceCollection(item) === "phd")); })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "PhD resources could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const types = useMemo(() => ["All types", ...new Set(resources.map((r) => r.type).filter(Boolean))], [resources]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((item) => (type === "All types" || item.type === type) && (!q || `${item.title} ${item.summary || ""} ${item.abstract || ""} ${item.author_name || ""} ${item.keywords || ""} ${item.specialty || ""}`.toLowerCase().includes(q)));
  }, [resources, query, type]);

  return (
    <main className={shell}>
      <header className="mb-7 border-b border-[#e5edf0] pb-7"><p className="mb-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#079da7]">Research library</p><h1 className="text-left text-3xl font-extrabold text-[#123c8c] md:text-4xl">PhD & Research Resources</h1><p className="mt-2 max-w-3xl text-sm leading-7 text-[#52677a] sm:text-base">Published resources submitted by PhD scholars and researchers, reviewed and approved by the Global Health Sphere editorial team.</p><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => setSubmissionOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#123c8c] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#0d2d69]">Submit a PhD resource <Send size={15}/></button><a href="#community" className="rounded-xl border border-[#dce6ec] bg-white px-4 py-2.5 text-sm font-bold text-[#123c8c] hover:border-[#079da7]">Community discussion</a></div></header>

      <section className="mb-5 rounded-2xl border border-[#e1e9ed] bg-white p-3 sm:p-4"><div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_220px]"> <label className="relative"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#079da7]"/><input className={`${field} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search PhD resources, author or topic…"/></label><select className={field} value={type} onChange={(e) => setType(e.target.value)}>{types.map((v) => <option key={v}>{v}</option>)}</select></div><div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#8191a0]"><span>Published resources only</span><span className="rounded-full border border-[#dce6ec] px-3 py-1 font-bold text-[#52677a]">{filtered.length} visible</span></div></section>

      {loading ? <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#079da7]"/></div> : error ? <p className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</p> : filtered.length ? <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{filtered.map((item) => <PublishedPhdCard key={item.id} item={item}/>)}</div> : <div className="rounded-2xl border border-dashed border-[#cbd9df] bg-white px-5 py-12 text-center"><BookOpen className="mx-auto text-[#079da7]" size={30}/><h2 className="mt-3 text-lg font-extrabold text-[#19314d]">No published PhD resources yet</h2><p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-[#718292]">When a PhD scholar submits a resource and an administrator approves and publishes it, it will appear here. There are no sample or dummy entries on this page.</p><button type="button" onClick={() => setSubmissionOpen(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#123c8c] px-4 py-2.5 text-sm font-extrabold text-white">Submit the first resource <Send size={15}/></button></div>}

      <p className="mt-7 rounded-xl border border-[#e5edf0] bg-[#f7fafb] p-4 text-sm leading-6 text-[#607487]">External links and research records should be checked for publication date, guideline version and relevance before citation.</p>
      <div id="community" className="mt-9 scroll-mt-24"><CommunityBoard board="phd-resources"/></div>
      <PhdSubmissionDrawer open={submissionOpen} onClose={() => setSubmissionOpen(false)}/>
    </main>
  );
}

// Route: /general-resources/
export function GeneralResourcesPage() {
  useCommunityScroll();
  return (
    <main className={shell}>
      <header className="mb-8"><p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">Resources</p><h1 className="text-left text-3xl font-extrabold text-[#123c8c] md:text-4xl">General Health Resources</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-[#52677a] sm:text-base">Official health agencies by country and simple guidance for judging online health information.</p></header>
      <section className="mb-9"><h2 className={h2}>Official health agencies</h2><div className="grid grid-cols-1 gap-4 md:grid-cols-2"> <LinkCard {...globalSource} text="Global health guidance, data and alerts."/>{countries.flatMap((country) => (countryDetails[country.slug]?.sources || []).map((source) => <LinkCard key={`${country.slug}-${source.url}`} name={`${country.label} – ${source.name}`} url={source.url}/>))}</div></section>
      <section className="mb-9 rounded-2xl bg-[#f3f9fb] p-6 max-md:p-4"><h2 className={h2}>How to judge health information online</h2><ul className="grid gap-2 pl-5 text-sm leading-6 text-[#172a43]" style={{ listStyle: "disc" }}>{evaluationTips.map((tip) => <li key={tip}>{tip}</li>)}</ul><div className="mt-4 flex flex-wrap gap-3 text-sm font-extrabold"><Link className="text-[#123c8c] hover:text-[#079da7]" to="/editorial-policy/">Editorial policy →</Link><Link className="text-[#123c8c] hover:text-[#079da7]" to="/medical-disclaimer/">Medical disclaimer →</Link><Link className="text-[#123c8c] hover:text-[#079da7]" to="/countries/">Country health hubs →</Link></div></section>
      <p className="mb-12 rounded-lg border border-[#f1e4bd] bg-[#fff9e9] p-4 text-sm text-[#655b43]">In an emergency, contact the emergency services available in your country immediately. This website does not provide diagnosis or personal treatment advice.</p>
      <div id="community" className="scroll-mt-24"><CommunityBoard board="general-resources"/></div>
    </main>
  );
}








// import { useEffect } from "react";
// import { Link, useLocation } from "react-router-dom";
// import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
// import CommunityBoard from "../components/community/CommunityBoard";
// import { countries } from "../data/countries";
// import { countryDetails, globalSource } from "../data/countrySources";
// import { evaluationTips, phdResources } from "../data/resources";

// const shell = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7";
// const h2 = "mb-4 text-left text-xl font-extrabold text-[#123c8c] md:text-2xl";

// function useCommunityScroll() {
//   const { hash } = useLocation();
//   useEffect(() => {
//     if (hash === "#community") setTimeout(() => document.getElementById("community")?.scrollIntoView({ behavior: "smooth" }), 150);
//   }, [hash]);
// }

// function LinkCard({ name, url, text }) {
//   return (
//     <a href={url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col rounded-2xl border border-[#e4edf0] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#9bd9d6] hover:shadow-lg">
//       <span className="flex items-center justify-between gap-2 text-base font-extrabold text-[#1a2b43]">{name}<OpenInNewRoundedIcon sx={{ fontSize: 18 }} className="shrink-0 text-[#079da7]" /></span>
//       {text && <span className="mt-2 text-sm leading-6 text-[#34445d]">{text}</span>}
//     </a>
//   );
// }

// // Route: /phd-resources/
// export function PhdResourcesPage() {
//   useCommunityScroll();
//   return (
//     <main className={shell}>
//       <header className="mb-8">
//         <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">Resources</p>
//         <h1 className="text-left text-3xl font-extrabold text-[#123c8c] md:text-4xl">PhD & Research Resources</h1>
//         <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52647a] sm:text-base">Trusted databases, registries and publishing standards for students, researchers and clinicians.</p>
//       </header>
//       {phdResources.map((group) => (
//         <section key={group.group} className="mb-9">
//           <h2 className={h2}>{group.group}</h2>
//           <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
//             {group.items.map((item) => <LinkCard key={item.url} {...item} />)}
//           </div>
//         </section>
//       ))}
//       <p className="mb-12 rounded-lg border border-[#f1e4bd] bg-[#fff9e9] p-4 text-sm text-[#655b43]">External links open third-party websites. Check the current publication date, guideline version and jurisdiction before citing a medical recommendation.</p>
//       <CommunityBoard board="phd-resources" />
//     </main>
//   );
// }

// // Route: /general-resources/
// export function GeneralResourcesPage() {
//   useCommunityScroll();
//   return (
//     <main className={shell}>
//       <header className="mb-8">
//         <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">Resources</p>
//         <h1 className="text-left text-3xl font-extrabold text-[#123c8c] md:text-4xl">General Health Resources</h1>
//         <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52647a] sm:text-base">Official health agencies by country and simple guidance for judging online health information.</p>
//       </header>

//       <section className="mb-9">
//         <h2 className={h2}>Official health agencies</h2>
//         <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
//           <LinkCard {...globalSource} text="Global health guidance, data and alerts." />
//           {countries.flatMap((country) =>
//             (countryDetails[country.slug]?.sources || []).map((source) => (
//               <LinkCard key={`${country.slug}-${source.url}`} name={`${country.flag} ${country.label} – ${source.name}`} url={source.url} />
//             ))
//           )}
//         </div>
//       </section>

//       <section className="mb-9 rounded-2xl bg-[#f3f9fb] p-6 max-md:p-4">
//         <h2 className={h2}>How to judge health information online</h2>
//         <ul className="grid gap-2 pl-5 text-sm leading-6 text-[#172a43]" style={{ listStyle: "disc" }}>
//           {evaluationTips.map((tip) => <li key={tip}>{tip}</li>)}
//         </ul>
//         <div className="mt-4 flex flex-wrap gap-3 text-sm font-extrabold">
//           <Link className="text-[#123c8c] hover:text-[#079da7]" to="/editorial-policy/">Editorial policy →</Link>
//           <Link className="text-[#123c8c] hover:text-[#079da7]" to="/medical-disclaimer/">Medical disclaimer →</Link>
//           <Link className="text-[#123c8c] hover:text-[#079da7]" to="/countries/">Country health hubs →</Link>
//         </div>
//       </section>

//       <p className="mb-12 rounded-lg border border-[#f1e4bd] bg-[#fff9e9] p-4 text-sm text-[#655b43]">In an emergency, contact the emergency services available in your country immediately. This website does not provide diagnosis or personal treatment advice.</p>
//       <CommunityBoard board="general-resources" />
//     </main>
//   );
// }
