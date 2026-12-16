import { Link, useParams } from "react-router-dom";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ArticleCard from "../components/ArticleCard";
import { countries } from "../data/countries";
import { countryDetails, globalSource } from "../data/countrySources";
import { useContent } from "../context/ContentContext";
import { splitByRegion } from "../utils/regionArticles";

const shell = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7";

// One reusable country template. The :slug route in App.jsx creates all nine country hubs.
export default function CountryPage() {
  const { slug } = useParams();
  const { articles, loading, error } = useContent();
  const country = countries.find((item) => item.slug === slug);

  if (!country) {
    return <main className={shell}><h1 className="!text-left text-2xl">Country not found</h1><Link className="mt-3 inline-flex font-bold text-[#079da7]" to="/countries/">Browse country hubs</Link></main>;
  }

  const details = countryDetails[country.slug] || { priorities: [], sources: [] };
  const { local, global } = splitByRegion(articles || [], country);
  const sources = [...details.sources, globalSource];

  return (
    <main className={shell}>
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#102f66] to-[#087f9a] p-7 text-white md:p-10">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#9be9dd]">Global Health Sphere · Country health hub</p>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><span className="text-xs font-extrabold uppercase tracking-widest text-white/65">{country.label}</span><h1 className="mt-1 !text-left !text-white text-3xl md:text-4xl">Healthcare in {country.name}</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-white/85">{country.focus}. This hub brings together country-relevant editorial coverage and official health information.</p></div>
          <Link to="/countries/" className="rounded-lg border border-white/40 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-white/10">All country hubs</Link>
        </div>
      </section>

      <section id="priorities" className="mb-9">
        <div className="mb-4"><p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#079da7]">What this country hub covers</p><h2 className="mt-1 !text-left text-2xl font-extrabold text-[#123c8c]">Editorial health priorities</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-[#52647a]">These are the initial coverage priorities listed in the Global Health Sphere strategy. Each topic can become a country-specific article after checking current national guidance.</p></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{details.priorities.map((item, index) => <Link key={item} to={`/articles/?q=${encodeURIComponent(item)}`} className="group flex items-start gap-3 rounded-xl border border-[#e3ebef] bg-white p-4 transition hover:border-[#9bd9d6] hover:shadow-sm"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#eaf8f6] text-xs font-extrabold text-[#079da7]">{String(index + 1).padStart(2, "0")}</span><span className="text-sm font-bold leading-5 text-[#34536a] group-hover:text-[#079da7]">{item}</span></Link>)}</div>
      </section>

      <section className="mb-9">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#079da7]">Published content</p><h2 className="mt-1 !text-left text-2xl font-extrabold text-[#123c8c]">Health articles for {country.name}</h2></div><span className="text-xs font-semibold text-[#8292a2]">Country-tagged articles</span></div>
        {loading ? <p className="text-sm font-semibold text-[#52647a]">Loading articles…</p> : error ? <p className="text-sm font-semibold text-[#52647a]">{error}</p> : local.length ? <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">{local.slice(0, 9).map((article) => <ArticleCard key={article.id} article={article} />)}</div> : <div className="rounded-xl border border-dashed border-[#cbd9df] bg-white p-7 text-center"><h3 className="!text-lg !text-[#19314d]">Country articles are being prepared</h3><p className="mt-2 text-sm text-[#52647a]">There are no published articles tagged for {country.name} yet. The editorial priorities above show the planned coverage areas.</p></div>}
      </section>

      {global.length > 0 && <section className="mb-9"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#079da7]">Useful background reading</p><h2 className="mt-1 !text-left text-2xl font-extrabold text-[#123c8c]">Global health explainers</h2></div><Link to="/articles/" className="text-sm font-bold text-[#123c8c] hover:text-[#079da7]">View all <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} /></Link></div><div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">{global.slice(0, 3).map((article) => <ArticleCard key={article.id} article={article} />)}</div></section>}

      <section className="mb-8 rounded-2xl border border-[#e3ebef] bg-[#f6fafb] p-5 md:p-7"><div className="mb-4"><p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#079da7]">Trusted starting points</p><h2 className="mt-1 !text-left text-2xl font-extrabold text-[#123c8c]">Official health references</h2><p className="mt-2 text-sm leading-6 text-[#52647a]">Use these national and global sources to verify current healthcare information before publishing.</p></div><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 rounded-xl border border-[#e4edf0] bg-white p-4 text-sm font-extrabold text-[#1a2b43] transition hover:border-[#079da7] hover:text-[#079da7]">{source.name}<OpenInNewRoundedIcon sx={{ fontSize: 18 }} /></a>)}</div></section>

      <div className="mb-5 rounded-xl border border-[#f1e4bd] bg-[#fffaf0] p-4 text-xs leading-5 text-[#655b43]">Editorial note: country-specific statistics, eligibility rules and clinical recommendations must be checked against current official national sources. The listed priorities are editorial starting points, not prevalence claims or personalised medical advice.</div>

      <nav aria-label="Other country hubs" className="flex flex-wrap gap-2">{countries.filter((item) => item.slug !== country.slug).map((item) => <Link key={item.slug} to={`/countries/${item.slug}/`} className="rounded-full border border-[#dcebed] bg-white px-3 py-2 text-xs font-bold text-[#34536a] hover:border-[#079da7] hover:text-[#079da7]">{item.label}</Link>)}</nav>
    </main>
  );
}













// import { Link, useParams } from "react-router-dom";
// import ArticleLibrary from "../components/ArticleLibrary";
// import { categories } from "../data/categories";

// export default function CategoryPage() {
//   const { slug } = useParams();
//   const category = categories.find((item) => item.slug === slug);

//   if (!category) {
//     return (
//       <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-12 lg:w-[calc(100%-4rem)]">
//         <h1 className="text-2xl font-extrabold text-[#123c8c]">Health topic not found</h1>
//         <Link className="mt-3 inline-flex font-bold text-[#079da7]" to="/health/">Browse all health topics</Link>
//       </main>
//     );
//   }

//   const Icon = category.icon;

//   return (
//     <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7">
//       <section className="mb-7 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-[#f0f8fb] to-[#eaf8f6] p-5 sm:p-7">
//         <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-[#079da7] shadow-sm sm:h-16 sm:w-16">
//           {Icon && <Icon sx={{ fontSize: 32 }} />}
//         </span>
//         <div className="min-w-0">
//           <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#079da7]">Health library / topic</p>
//           <h1 className="mt-1 text-left text-2xl font-extrabold text-[#123c8c] sm:text-3xl">{category.title}</h1>
//           <p className="mt-2 max-w-3xl text-left text-sm leading-6 text-[#40566d]">{category.description}</p>
//         </div>
//       </section>

//       <ArticleLibrary
//         key={category.slug}
//         title={`${category.title} Articles`}
//         headingTag="h2"
//         initialCategory={category.slug}
//         lockedCategory
//       />
//     </main>
//   );
// }

