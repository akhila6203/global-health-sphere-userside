import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import { contributorChecks, doctorOpinionTopics, expertDeskFormats, opinionCategories } from "../data/doctorOpinionTopics";
import CommunityBoard from "../components/community/CommunityBoard";

const shell = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-8 lg:w-[calc(100%-4rem)] max-md:py-6";
const field = "w-full rounded-xl border border-[#dce6ec] bg-white px-4 py-3 text-sm font-semibold text-[#19314d] outline-none transition focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";

export default function DoctorsOpinionsPage() {
  const [activeCategory, setActiveCategory] = useState("All topics");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const visibleTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = doctorOpinionTopics.filter((topic) => {
      const categoryMatch = activeCategory === "All topics" || topic.category === activeCategory;
      const searchMatch = !q || `${topic.title} ${topic.category} ${topic.summary} ${topic.format} ${topic.prompt}`.toLowerCase().includes(q);
      return categoryMatch && searchMatch;
    });
    return sort === "az" ? [...filtered].sort((a, b) => a.title.localeCompare(b.title)) : filtered;
  }, [activeCategory, search, sort]);

  return (
    <main className={shell}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5edf0] pb-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#718393]"><Link to="/" className="hover:text-[#079da7]">Home</Link><span>/</span><span className="text-[#123c8c]">Doctor's Opinions</span></div>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#eaf6f5] px-3 py-1.5 text-[11px] font-extrabold text-[#087f83]"><span className="h-2 w-2 rounded-full bg-[#079da7]"/> Global Health Expert Desk</span>
      </div>

      <header className="mb-7 grid gap-5 rounded-2xl border border-[#e2eaee] bg-white p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center">
        <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#079da7]">Community-led knowledge · Expert-reviewed perspectives</p><h1 className="mt-2 !text-left text-3xl font-extrabold leading-tight text-[#123c8c] md:text-4xl">Doctor's Opinions & Expert Insights</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-[#596e80] md:text-base">A discussion space for evidence-informed health perspectives, clinical conversations and research explainers. Browse a topic, explore the question and contribute an expert perspective.</p><div className="mt-4 flex flex-wrap gap-2"><a href="#expert-feed" className="inline-flex items-center gap-2 rounded-xl bg-[#123c8c] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#0d2d69]">Explore discussions <ArrowForwardRoundedIcon fontSize="small"/></a><Link to="/write-for-us/" className="inline-flex items-center gap-2 rounded-xl border border-[#dce6ec] px-4 py-2.5 text-sm font-bold text-[#123c8c] hover:border-[#079da7]">Share an expert perspective</Link></div></div>
        <div className="rounded-xl bg-[#f2f7f8] p-5"><div className="flex items-center gap-2 text-[#079da7]"><MedicalServicesOutlinedIcon/><span className="text-[11px] font-extrabold uppercase tracking-wider">Editorial desk</span></div><p className="mt-3 text-lg font-extrabold leading-snug text-[#19314d]">Good questions. Qualified voices. Clear evidence.</p><p className="mt-2 text-xs leading-5 text-[#65798a]">Topics shown here are editorial discussion briefs, not individual doctors' published statements or personal medical advice.</p></div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
        <section id="expert-feed" className="min-w-0 scroll-mt-24">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#079da7]">Community feed</p><h2 className="mt-1 !text-left text-2xl font-extrabold text-[#123c8c]">Topics worth discussing</h2><p className="mt-1 text-sm text-[#718393]">Explore questions prepared for clinician and researcher contributions.</p></div><span className="text-xs font-bold text-[#80909d]">{visibleTopics.length} topics</span></div>

          <div className="mb-3 rounded-xl border border-[#e1e9ed] bg-white p-3">
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_170px]"><label className="relative block"><SearchRoundedIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#079da7]"/><input className={`${field} pl-10`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search discussions, specialties, questions…" aria-label="Search expert discussions"/></label><select className={field} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort discussions"><option value="featured">Recommended</option><option value="az">Title A–Z</option></select></div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{opinionCategories.map((category) => <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${activeCategory === category ? "border-[#123c8c] bg-[#123c8c] text-white" : "border-[#e0e8ec] bg-white text-[#536a7d] hover:border-[#079da7] hover:text-[#079da7]"}`}>{category}</button>)}</div>
          </div>

          <div className="space-y-3">
            {visibleTopics.length ? visibleTopics.map((topic, index) => (
              <article key={topic.id} className="overflow-hidden rounded-xl border border-[#e1e9ed] bg-white transition hover:border-[#b6d9dc] hover:shadow-[0_7px_22px_rgba(18,60,140,.05)]">
                <div className="flex items-center justify-between gap-3 border-b border-[#edf1f3] bg-[#fbfcfd] px-4 py-3"><div className="flex min-w-0 items-center gap-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e8f4f5] text-[#087f83]"><LocalHospitalOutlinedIcon sx={{fontSize:17}}/></span><div className="min-w-0"><p className="truncate text-xs font-extrabold text-[#29465f]">Global Health Sphere</p><p className="text-[10px] text-[#8795a1]">Editorial topic · {topic.format}</p></div></div><span className="shrink-0 rounded-full bg-[#edf4fb] px-2.5 py-1 text-[10px] font-extrabold text-[#315c8d]">{topic.category}</span></div>
                <div className="p-4 sm:p-5"><div className="flex gap-3"><div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f1f6f8] text-xs font-extrabold text-[#6c8192] sm:flex">{String(index + 1).padStart(2, "0")}</div><div className="min-w-0 flex-1"><h3 className="!text-left text-lg font-extrabold leading-snug text-[#19314d]">{topic.title}</h3><p className="mt-2 text-sm leading-6 text-[#5c7080]">{topic.summary}</p><div className="mt-4 rounded-xl border-l-[3px] border-[#079da7] bg-[#f5f9fa] px-4 py-3"><p className="text-[10px] font-extrabold uppercase tracking-wider text-[#07878a]">Discussion question</p><p className="mt-1 text-sm font-semibold leading-6 text-[#344b60]">{topic.prompt}</p></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#81909d]"><ForumOutlinedIcon sx={{fontSize:15}}/> Open topic for expert contribution</span><Link to="/write-for-us/" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123c8c] hover:text-[#079da7]">Contribute perspective <ArrowForwardRoundedIcon sx={{fontSize:15}}/></Link></div></div></div></div>
              </article>
            )) : <div className="rounded-xl border border-dashed border-[#cbd9df] bg-white p-10 text-center"><p className="font-bold text-[#52647a]">No discussions match your search.</p><button type="button" onClick={() => { setSearch(""); setActiveCategory("All topics"); }} className="mt-2 text-sm font-extrabold text-[#079da7]">Clear filters</button></div>}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-xl border border-[#e1e9ed] bg-white p-5"><div className="mb-3 flex items-center gap-2"><ForumOutlinedIcon className="text-[#079da7]"/><h2 className="!text-left text-base font-extrabold text-[#123c8c]">How the expert desk works</h2></div><div className="space-y-3">{expertDeskFormats.map((item, i) => <div key={item.title} className="border-b border-[#edf1f3] pb-3 last:border-0 last:pb-0"><div className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-md bg-[#f0f6f8] text-[10px] font-extrabold text-[#079da7]">{i + 1}</span><h3 className="text-sm font-extrabold text-[#29445b]">{item.title}</h3></div><p className="mt-1 pl-8 text-xs leading-5 text-[#718393]">{item.description}</p></div>)}</div></section>
          <section className="rounded-xl border border-[#dce9ed] bg-[#f5fafb] p-5"><div className="mb-3 flex items-center gap-2 text-[#079da7]"><VerifiedUserOutlinedIcon/><h2 className="!text-left text-base font-extrabold text-[#123c8c]">Contributor standards</h2></div><ul className="list-disc space-y-2 pl-4 text-xs leading-5 text-[#465d70]">{contributorChecks.map((item) => <li key={item}>{item}</li>)}</ul><Link to="/contributors/" className="mt-4 inline-flex text-xs font-extrabold text-[#123c8c] hover:text-[#079da7]">Meet our contributors <ArrowForwardRoundedIcon sx={{fontSize:15}}/></Link></section>
          <section className="rounded-xl border border-[#efe4c7] bg-[#fffaf0] p-5"><h2 className="!text-left text-sm font-extrabold text-[#765d2a]">Evidence before opinion</h2><p className="mt-2 text-xs leading-5 text-[#685d45]">Expert perspectives must be clearly identified, supported by appropriate evidence and separated from established clinical guidance. This page does not provide personal diagnosis or treatment instructions.</p><Link to="/medical-review-policy/" className="mt-3 inline-flex text-xs font-extrabold text-[#765d2a] underline">Read medical review policy</Link></section>
        </aside>
      </div>

      <div className="mt-10 border-t border-[#e4ecef] pt-8">
        <CommunityBoard board="doctors" />
      </div>
    </main>
  );
}
