import { useMemo, useState } from "react";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import { Link } from "react-router-dom";
import { countries } from "../data/countries";
import { countryDetails, globalSource } from "../data/countrySources";

const fieldClass = "w-full rounded-xl border border-[#dce8ed] bg-white px-4 py-3 text-sm font-semibold text-[#19314d] outline-none transition focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";

export default function CountriesPage() {
  const [query, setQuery] = useState("");
  const filteredCountries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return countries;
    return countries.filter((country) => {
      const priorities = countryDetails[country.slug]?.priorities || [];
      return `${country.name} ${country.label} ${country.focus} ${priorities.join(" ")}`.toLowerCase().includes(normalized);
    });
  }, [query]);

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7">
      <section className="mb-7 rounded-2xl bg-gradient-to-r from-[#102f66] to-[#087f9a] p-7 text-white md:p-9">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#9be9dd]">Global healthcare directory</p>
        <h1 className="!text-left !text-white text-3xl md:text-4xl">Explore Healthcare by Country</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/85">Explore nine country hubs with locally relevant editorial priorities, related health articles and links to official national health information.</p>
      </section>

      <label className="relative mb-6 block max-w-xl">
        <SearchRoundedIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#079da7]" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search country or health priority..." aria-label="Search countries and health priorities" className={`${fieldClass} pl-10`} />
      </label>

      <div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm font-semibold text-[#52647a]"><b className="text-[#123c8c]">{filteredCountries.length}</b> of 9 country hubs</p><Link to={globalSource.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123c8c] hover:text-[#079da7]">Global source: WHO <OpenInNewRoundedIcon sx={{ fontSize: 15 }} /></Link></div>

      {filteredCountries.length ? (
        <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {filteredCountries.map((country) => {
            const details = countryDetails[country.slug] || { priorities: [], sources: [] };
            return (
              <article key={country.slug} className="flex h-full flex-col rounded-2xl border border-[#e3ebef] bg-white p-5 transition hover:-translate-y-1 hover:border-[#9bd9d6] hover:shadow-[0_12px_28px_rgba(18,60,140,.08)]">
                <div className="mb-3 flex items-center justify-between"><span className="rounded-full bg-[#eaf8f6] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#087f89]">Country health hub</span><span className="text-xs font-bold text-[#8292a2]">{country.label}</span></div>
                <h2 className="!text-left text-xl font-extrabold text-[#19314d]">{country.name}</h2>
                <p className="mt-2 text-sm leading-6 text-[#52647a]">{country.focus}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">{details.priorities.slice(0, 4).map((priority) => <span key={priority} className="rounded-full bg-[#f2f7fa] px-2.5 py-1 text-[11px] font-semibold text-[#456075]">{priority}</span>)}</div>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#edf2f4] pt-4 mt-5"><span className="text-xs font-semibold text-[#8292a2]">{details.priorities.length} editorial priorities</span><Link to={`/countries/${country.slug}/`} className="inline-flex items-center gap-1 text-sm font-extrabold text-[#123c8c] hover:text-[#079da7]">Explore hub <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} /></Link></div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#cbd9df] px-6 py-12 text-center"><h2 className="text-xl font-extrabold text-[#123c8c]">No country found</h2><p className="mt-2 text-sm text-[#52647a]">Try another country name or health priority.</p></div>
      )}

      <p className="mt-8 rounded-xl border border-[#f1e4bd] bg-[#fffaf0] p-4 text-xs leading-5 text-[#655b43]">Country-specific statistics, healthcare eligibility and clinical recommendations must be checked against current official national sources before publication. Editorial priorities are starting points for coverage, not claims about disease prevalence.</p>
    </main>
  );
}



// import { countries } from "../data/countries";
// import CountryCard from "../components/CountryCard";
// export default function CountriesPage() {
//   return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)] py-12 max-md:py-8"><div className="mb-9 rounded-2xl bg-[#f3f9fb] px-8 py-9 text-center max-md:px-5 max-md:py-7"><span className="mb-2 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">Global healthcare directory</span><h1>Country Health Hubs</h1></div><div className="grid grid-cols-3 gap-4 max-md:grid-cols-2 grid-cols-3 max-md:grid-cols-2">{countries.map(country=><CountryCard key={country.slug} country={country}/>)}</div></main>;
// }
