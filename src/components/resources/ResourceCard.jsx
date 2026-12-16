/* ------------------------------------------------------------------
   src/components/resources/ResourceCard.jsx   (NEW FILE)
   ONE card used by: PhD page, Journal page and the Home page section.
------------------------------------------------------------------- */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import {
  getResourceThumbnail,
  resourceAssetUrl,
  cleanResourceSpecialty,
} from "../../api/resourcesApi";

const gradients = [
  "from-[#e5f8f5] to-[#edf2ff]",
  "from-[#edf2ff] to-[#e8f6ef]",
  "from-[#eaf6f5] to-[#e8eef8]",
];

export default function ResourceCard({ item, config, index = 0 }) {
  const [failed, setFailed] = useState(false);
  const image = getResourceThumbnail(item);
  const specialty = cleanResourceSpecialty(item.specialty);
  const detailPath = `/resources/${item.slug}/`;
  const institution = item.author_institution || item.institution;
  const meta = [item.author_name, institution].filter(Boolean).join(" · ");
  const Icon = config.key === "phd" ? FileText : BookOpen;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e4edf0] bg-white shadow-[0_1px_2px_rgba(18,60,140,.04)] transition duration-300 hover:-translate-y-1 hover:border-[#b9d6dc] hover:shadow-[0_14px_30px_rgba(18,60,140,.10)]">
      <Link
        to={detailPath}
        aria-label={item.title}
        className="relative block aspect-[16/9] overflow-hidden bg-[#edf4f6]"
      >
        {image && !failed ? (
          <img
            src={resourceAssetUrl(image)}
            alt={item.title}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span
            className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br ${gradients[index % gradients.length]} text-[#41617c]`}
          >
            <Icon size={30} />
            <span className="text-[10px] font-bold uppercase tracking-[.14em]">
              {item.type || config.title}
            </span>
          </span>
        )}
        {item.type && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#123c8c] shadow-sm">
            {item.type}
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

        {/* short description: max 3 lines, then ... */}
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
