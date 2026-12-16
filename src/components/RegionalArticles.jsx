import { useState } from "react";
import { Link } from "react-router-dom";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import SectionHeading from "./SectionHeading";
import { countries } from "../data/countries";
import { countryDetails } from "../data/countrySources";

const container = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)]";

// Static country spotlight. No API, database or IP-location lookup is used here.
export default function RegionalArticles() {
  const [selectedSlug, setSelectedSlug] = useState("india");
  const selected = countries.find((item) => item.slug === selectedSlug) || countries[0];
  const details = countryDetails[selected.slug] || { priorities: [], sources: [] };

  return (
    <section className={`${container} py-16 max-md:py-12`}>
      <SectionHeading eyebrow="Country-specific health priorities" title="Explore Health by Your Country" />
      <p className="mx-auto mb-5 max-w-3xl text-center text-sm leading-6 text-[#52647a]">Choose one of our nine country hubs to explore locally relevant health priorities, official national references and related articles.</p>
      <div className="mb-5 flex flex-wrap justify-center gap-2">
        {countries.map((country) => (
          <button key={country.slug} type="button" onClick={() => setSelectedSlug(country.slug)} aria-pressed={selected.slug === country.slug} className={`rounded-full border px-3 py-2 text-xs font-extrabold transition ${selected.slug === country.slug ? "border-[#123c8c] bg-[#123c8c] text-white" : "border-[#dcebed] bg-white text-[#34536a] hover:border-[#079da7] hover:text-[#079da7]"}`}>
            {country.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 rounded-2xl border border-[#e2ebef] bg-white p-5 shadow-[0_8px_25px_rgba(18,60,140,.05)] md:grid-cols-[1fr_280px] md:p-7">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#079da7]"><PublicRoundedIcon /><span className="text-xs font-extrabold uppercase tracking-[.15em]">Country spotlight</span></div>
          <h3 className="!text-left text-2xl font-extrabold text-[#123c8c]">{selected.name}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52647a]">{selected.focus}. Explore the country hub for editorial coverage and official health information.</p>
          <div className="mt-4 flex flex-wrap gap-2">{details.priorities.map((priority) => <span key={priority} className="rounded-full bg-[#f0f7fa] px-3 py-1.5 text-xs font-bold text-[#34536a]">{priority}</span>)}</div>
        </div>
        <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#f4fafb] p-5">
          <div><p className="text-xs font-extrabold uppercase tracking-wider text-[#079da7]">Country hub</p><p className="mt-1 text-sm leading-6 text-[#52647a]">Read the country overview, explore health priorities and visit official sources.</p></div>
          <Link to={`/countries/${selected.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#123c8c] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#079da7]">Open {selected.label} hub <ArrowForwardRoundedIcon fontSize="small" /></Link>
        </div>
      </div>
    </section>
  );
}
