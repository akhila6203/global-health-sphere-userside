import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, FileText, GraduationCap, LibraryBig } from "lucide-react";
import {
  getResources,
  getResourceCollection,
  getResourceThumbnail,
  resourceAssetUrl,
  cleanResourceSpecialty,
} from "../../api/resourcesApi";
import { dummyResources, USE_DUMMY_RESOURCES } from "../../data/resourceDummy";
import { shell } from "./ResourceHeader";

const PANELS = [
  {
    key: "phd",
    title: "PhD Resources",
    text: "Scholar research, reviews and methodology guides.",
    path: "/phd-resources/",
    Icon: GraduationCap,
    Fallback: FileText,
  },
  {
    key: "journals",
    title: "Journal Resources",
    text: "Published articles, reviews and health research insights.",
    path: "/resources/",
    Icon: LibraryBig,
    Fallback: BookOpen,
  },
];

function Row({ item, Fallback }) {
  const [failed, setFailed] = useState(false);
  const image = getResourceThumbnail(item);
  const topic = cleanResourceSpecialty(item.specialty) || item.type || "Research";

  return (
    <Link
      to={`/resources/${item.slug}/`}
      className="group flex gap-3 rounded-xl border border-transparent p-2.5 transition hover:border-[#dbe8ec] hover:bg-[#f6fafb]"
    >
      <span className="grid h-[72px] w-[92px] shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-[#e5f8f5] to-[#edf2ff] text-[#41617c]">
        {image && !failed ? (
          <img src={resourceAssetUrl(image)} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
        ) : (
          <Fallback size={24} />
        )}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-1 text-[10px] font-bold uppercase tracking-wide text-[#079da7]">{topic}</span>
        <span className="mt-0.5 line-clamp-2 block text-sm font-extrabold leading-5 text-[#19314d] group-hover:text-[#079da7]">
          {item.title}
        </span>
        <span className="mt-1 line-clamp-1 block text-xs text-[#7c8c9a]">
          {[item.author_name, item.author_institution].filter(Boolean).join(" · ") || item.type}
        </span>
      </span>
    </Link>
  );
}

export default function HomeResourcesSection() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    let active = true;
    getResources()
      .catch(() => [])
      .then((data) => active && setRows(data.length || !USE_DUMMY_RESOURCES ? data : dummyResources));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-[#f5f9fb] py-14 max-md:py-10">
      <div className={shell}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#079da7]">Research library</p>
            <h2 className="mt-2 !text-left text-3xl font-extrabold text-[#123c8c] max-md:text-2xl">
              Research &amp; Resources
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52677a]">
              Explore PhD research and journal publications shared by scholars and the health community.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {PANELS.map(({ key, title, text, path, Icon, Fallback }) => {
            const list = rows.filter((row) => getResourceCollection(row) === key).slice(0, 3);
            return (
              <div key={key} className="flex flex-col rounded-2xl border border-[#e0ebef] bg-white p-5 shadow-[0_8px_24px_rgba(18,60,140,.05)] sm:p-6">
                <div className="flex items-start justify-between gap-3 border-b border-[#edf1f3] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e8f7f6] text-[#079da7]">
                      <Icon size={22} />
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#123c8c]">{title}</h3>
                      <p className="text-xs text-[#718292]">{text}</p>
                    </div>
                  </div>
                  <Link to={path} className="hidden shrink-0 items-center gap-1 text-xs font-extrabold text-[#079da7] hover:text-[#123c8c] sm:inline-flex">
                    View all <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="mt-3 flex-1 space-y-1">
                  {list.length ? (
                    list.map((item) => <Row key={item.id || item.slug} item={item} Fallback={Fallback} />)
                  ) : (
                    <p className="py-6 text-center text-sm text-[#718292]">New resources will appear here soon.</p>
                  )}
                </div>

                <Link
                  to={path}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#123c8c] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#079da7]"
                >
                  Browse {title} <ArrowRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
