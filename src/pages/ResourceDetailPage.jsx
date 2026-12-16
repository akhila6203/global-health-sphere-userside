import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Download,
  FileText,
  ExternalLink,
  CalendarDays,
  UserRound,
} from "lucide-react";

import {
  getResourceBySlug,
  getResources,
  resourceAssetUrl,
  downloadResourceAsset,
  getResourceThumbnail,
  isImageAsset,
  cleanResourceSpecialty,
  getResourceCollection,
} from "../api/resourcesApi";
import { dummyResources, findDummyResource, USE_DUMMY_RESOURCES } from "../data/resourceDummy";
import {
  RESOURCE_CONFIG,
  ResourceHero,
  ResourceTabs,
  shell,
} from "../components/resources/ResourceHeader";

function MoreResourceLink({ resource }) {
  return (
    <Link to={`/resources/${resource.slug}/`} className="block border-b border-[#edf1f3] py-3 last:border-0">
      <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#34445d] hover:text-[#079da7]">
        {resource.title}
      </h3>
      <p className="mt-1 text-[11px] text-[#8493a0]">{resource.type || "Research resource"}</p>
    </Link>
  );
}

export default function ResourceDetailPage() {
  const { slug } = useParams();

  const [item, setItem] = useState(null);
  const [moreResources, setMoreResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setItem(null);
    setImageFailed(false);

    Promise.all([
      getResourceBySlug(slug).catch((err) => {
        const dummy = findDummyResource(slug); // dummy fallback
        if (dummy) return dummy;
        throw err;
      }),
      getResources().catch(() => []),
    ])
      .then(([resource, resources]) => {
        if (!active) return;
        setItem(resource);
        const pool = resources.length || !USE_DUMMY_RESOURCES ? resources : dummyResources;
        const group = getResourceCollection(resource);
        setMoreResources(
          pool
            .filter((row) => String(row.slug) !== String(slug) && getResourceCollection(row) === group)
            .slice(0, 6),
        );
      })
      .catch((e) => active && setError(e?.response?.data?.message || "Resource unavailable"))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className={`${shell} flex justify-center py-20`}>
        <Loader2 className="animate-spin text-[#079da7]" />
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className={`${shell} py-10`}>
        <Link to="/resources/" className="text-sm font-bold text-[#123c8c]">
          <ArrowLeft className="mr-1 inline" size={16} />
          Resources
        </Link>
        <p className="mt-5 rounded-xl border border-[#e5edf0] bg-white p-5 text-sm text-[#52647a]">
          {error || "Resource not found."}
        </p>
      </main>
    );
  }

  const collection = getResourceCollection(item);
  const config = RESOURCE_CONFIG[collection] || RESOURCE_CONFIG.journals;
  const thumbnail = getResourceThumbnail(item);
  const documentUrl = item.pdf_url && !isImageAsset(item.pdf_url) ? item.pdf_url : "";
  const specialty = cleanResourceSpecialty(item.specialty);

  const download = async () => {
    if (!documentUrl) return;
    setDownloadBusy(true);
    try {
      await downloadResourceAsset(documentUrl, `${(item.slug || "publication").replace(/[^a-z0-9-_]/gi, "-")}.pdf`);
    } catch {
      window.alert("The PDF could not be downloaded. Please try again.");
    } finally {
      setDownloadBusy(false);
    }
  };

  return (
    <main>
      {/* same header as the list page */}
      <ResourceHero config={config} crumb={item.title} />
      <ResourceTabs config={config} />

      <div className={`${shell} grid items-start gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:py-10`}>
        <article className="min-w-0 overflow-hidden rounded-xl border border-[#e2eaee] bg-white">
          <div className="flex min-h-[200px] items-center justify-center bg-[#edf4f6] sm:min-h-[280px]">
            {thumbnail && !imageFailed ? (
              <img
                src={resourceAssetUrl(thumbnail)}
                alt={item.title}
                className="max-h-[420px] w-full object-contain"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 py-12 text-[#7890a1]">
                <FileText size={42} />
                <span className="text-xs font-semibold">{item.type || "Publication"}</span>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#079da7]">
              <span>{item.type || "Research resource"}</span>
              {specialty && (
                <>
                  <span>·</span>
                  <span>{specialty}</span>
                </>
              )}
            </div>

            <h2 className="mt-3 !text-left text-2xl font-extrabold leading-tight text-[#123c8c] sm:text-3xl">
              {item.title}
            </h2>

            {item.summary && <p className="mt-3 text-sm leading-7 text-[#52677a]">{item.summary}</p>}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-b border-[#edf1f3] pb-4 text-xs text-[#718292]">
              {item.author_name && (
                <span className="inline-flex items-center gap-1.5">
                  <UserRound size={14} />
                  {item.author_name}
                  {item.author_qualification ? ` · ${item.author_qualification}` : ""}
                </span>
              )}
              {item.author_institution && <span>{item.author_institution}</span>}
              {item.published_at && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  {new Date(item.published_at).toLocaleDateString()}
                </span>
              )}
              {item.doi && <span>DOI: {item.doi}</span>}
            </div>

            {item.abstract && (
              <section className="mt-6">
                <h3 className="!text-left text-lg font-extrabold text-[#123c8c]">Abstract</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#34445d]">{item.abstract}</p>
              </section>
            )}

            {item.content && (
              <section className="mt-7">
                <h3 className="!text-left text-lg font-extrabold text-[#123c8c]">Publication Details</h3>
                <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#34445d]">{item.content}</div>
              </section>
            )}

            {item.references_text && (
              <section className="mt-7">
                <h3 className="!text-left text-lg font-extrabold text-[#123c8c]">References</h3>
                <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#52677a]">{item.references_text}</div>
              </section>
            )}

            {documentUrl && (
              <section className="mt-7 rounded-xl border border-[#dce7ec] bg-[#f7fafb] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-lg bg-[#e8effa] text-[#123c8c]">
                      <FileText size={23} />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#19314d]">Attached PDF</h3>
                      <p className="mt-1 text-[11px] text-[#718292]">View online or download a copy.</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={resourceAssetUrl(documentUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-[#cbd9e1] bg-white px-3 py-2 text-xs font-bold text-[#123c8c] hover:bg-[#f0f5f8]"
                    >
                      <ExternalLink size={14} /> View PDF
                    </a>
                    <button
                      type="button"
                      onClick={download}
                      disabled={downloadBusy}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#123c8c] px-3 py-2 text-xs font-bold text-white hover:bg-[#079da7] disabled:opacity-60"
                    >
                      <Download size={14} /> {downloadBusy ? "Downloading…" : "Download PDF"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {!item.abstract && !item.content && !item.references_text && (
              <p className="mt-6 text-sm text-[#718292]">No additional publication details were provided.</p>
            )}
          </div>
        </article>

        <aside className="lg:sticky lg:top-28">
          <section className="rounded-xl border border-[#e2eaee] bg-white p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#edf1f3] pb-3">
              <h3 className="text-sm font-extrabold text-[#123c8c]">More {config.title}</h3>
              <Link to={config.path} className="text-xs font-bold text-[#079da7]">View all</Link>
            </div>
            {moreResources.length ? (
              moreResources.map((resource) => <MoreResourceLink key={resource.id || resource.slug} resource={resource} />)
            ) : (
              <p className="py-3 text-xs text-[#718292]">More published resources will appear here.</p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}





// import { useEffect, useMemo, useState } from "react";
// import { Link, useParams } from "react-router-dom";
// import {
//   Loader2,
//   ArrowLeft,
//   Download,
//   FileText,
//   BookOpen,
//   ExternalLink,
//   CalendarDays,
//   UserRound,
// } from "lucide-react";

// import { articles } from "../data/articles";

// import {
//   getResourceBySlug,
//   getResources,
//   resourceAssetUrl,
//   downloadResourceAsset,
//   getResourceThumbnail,
//   isImageAsset,
//   cleanResourceSpecialty,
//   getResourceCollection,
// } from "../api/resourcesApi";

// const shell =
//   "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-8 lg:w-[calc(100%-4rem)] max-md:py-5";

// const slugify = (value = "") =>
//   String(value)
//     .toLowerCase()
//     .trim()
//     .replace(/[^a-z0-9]+/g, "-")
//     .replace(/^-|-$/g, "");

// function articleImage(article = {}) {
//   return (
//     article.image ||
//     article.imageUrl ||
//     article.image_url ||
//     article.coverImage ||
//     article.cover_image ||
//     article.thumbnail ||
//     ""
//   );
// }

// function ArticleCard({ article }) {
//   const image = articleImage(article);

//   return (
//     <Link
//       to={`/article/${article.slug || slugify(article.title)}/`}
//       className="group flex gap-3 rounded-lg border border-[#e5edf0] bg-white p-3 transition hover:border-[#b9d6dc] hover:shadow-sm"
//     >
//       {image ? (
//         <img
//           src={image}
//           alt={article.title}
//           className="h-[76px] w-[92px] shrink-0 rounded-md object-cover"
//           loading="lazy"
//         />
//       ) : (
//         <div className="grid h-[76px] w-[92px] shrink-0 place-items-center rounded-md bg-[#edf5f6] text-[#079da7]">
//           <BookOpen size={22} />
//         </div>
//       )}

//       <div className="min-w-0">
//         <h3 className="line-clamp-2 text-xs font-extrabold leading-5 text-[#19314d] group-hover:text-[#079da7]">
//           {article.title}
//         </h3>

//         <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#718292]">
//           {article.excerpt ||
//             article.summary ||
//             article.description ||
//             "Explore this related health topic."}
//         </p>

//         <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#123c8c]">
//           Read article <ExternalLink size={11} />
//         </span>
//       </div>
//     </Link>
//   );
// }

// function RelatedResource({ resource }) {
//   return (
//     <Link
//       to={`/resources/${resource.slug}/`}
//       className="block border-b border-[#edf1f3] py-3 last:border-0"
//     >
//       <h3 className="line-clamp-2 text-xs font-bold leading-5 text-[#34445d] hover:text-[#079da7]">
//         {resource.title}
//       </h3>

//       <p className="mt-1 text-[10px] text-[#8493a0]">
//         {resource.type || "Research resource"}
//       </p>
//     </Link>
//   );
// }

// export default function ResourceDetailPage() {
//   const { slug } = useParams();

//   const [item, setItem] = useState(null);
//   const [moreResources, setMoreResources] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [imageFailed, setImageFailed] = useState(false);
//   const [downloadBusy, setDownloadBusy] = useState(false);

//   useEffect(() => {
//     let active = true;

//     setLoading(true);
//     setError("");
//     setItem(null);
//     setImageFailed(false);

//     Promise.all([
//       getResourceBySlug(slug),
//       getResources().catch(() => []),
//     ])
//       .then(([resource, resources]) => {
//         if (!active) return;

//         setItem(resource);

//         setMoreResources(
//           resources
//             .filter((row) => String(row.slug) !== String(slug))
//             .slice(0, 6)
//         );
//       })
//       .catch((e) => {
//         if (active) {
//           setError(
//             e?.response?.data?.message || "Resource unavailable"
//           );
//         }
//       })
//       .finally(() => {
//         if (active) setLoading(false);
//       });

//     return () => {
//       active = false;
//     };
//   }, [slug]);

//   const relatedArticles = useMemo(() => {
//     if (!item || !Array.isArray(articles)) return [];

//     const itemWords = `
//       ${item.title || ""}
//       ${item.specialty || ""}
//       ${item.category || ""}
//       ${item.keywords || ""}
//       ${item.abstract || ""}
//     `.toLowerCase();

//     const itemTokens = new Set(
//       itemWords
//         .split(/[^a-z0-9]+/)
//         .filter((word) => word.length > 3)
//     );

//     return articles
//       .map((article) => {
//         const articleTags = Array.isArray(article.tags)
//           ? article.tags.join(" ")
//           : String(article.tags || "");

//         const text = `
//           ${article.title || ""}
//           ${article.excerpt || ""}
//           ${article.categorySlug || ""}
//           ${articleTags}
//         `.toLowerCase();

//         const score = [...itemTokens].reduce(
//           (total, word) => total + (text.includes(word) ? 1 : 0),
//           0
//         );

//         return { article, score };
//       })
//       .filter(
//         ({ article, score }) =>
//           score > 0 && article.slug !== slug
//       )
//       .sort((a, b) => b.score - a.score)
//       .slice(0, 6)
//       .map(({ article }) => article);
//   }, [item, slug]);

//   if (loading) {
//     return (
//       <main className={`${shell} flex justify-center py-20`}>
//         <Loader2 className="animate-spin text-[#079da7]" />
//       </main>
//     );
//   }

//   if (error || !item) {
//     return (
//       <main className={shell}>
//         <Link
//           to="/resources/"
//           className="text-sm font-bold text-[#123c8c]"
//         >
//           <ArrowLeft className="mr-1 inline" size={16} />
//           Resources
//         </Link>

//         <p className="mt-5 rounded-xl border border-[#e5edf0] bg-white p-5 text-sm text-[#52647a]">
//           {error || "Resource not found."}
//         </p>
//       </main>
//     );
//   }

//   const thumbnail = getResourceThumbnail(item);

//   const documentUrl =
//     item.pdf_url && !isImageAsset(item.pdf_url)
//       ? item.pdf_url
//       : "";

//   const specialty = cleanResourceSpecialty(item.specialty);
//   const collection = getResourceCollection(item);

//   const download = async () => {
//     if (!documentUrl) return;

//     setDownloadBusy(true);

//     try {
//       await downloadResourceAsset(
//         documentUrl,
//         `${(item.slug || "publication").replace(
//           /[^a-z0-9-_]/gi,
//           "-"
//         )}.pdf`
//       );
//     } catch {
//       window.alert(
//         "The PDF could not be downloaded. Please try again."
//       );
//     } finally {
//       setDownloadBusy(false);
//     }
//   };

//   return (
//     <main className={shell}>
//       <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//         <Link
//           to="/resources/"
//           className="inline-flex items-center gap-1 text-xs font-bold text-[#123c8c] hover:text-[#079da7]"
//         >
//           <ArrowLeft size={15} />
//           Back to resources
//         </Link>

//         <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7c8c9a]">
//           {collection === "phd"
//             ? "PhD resource"
//             : collection === "journals"
//               ? "Journal resource"
//               : "Research library"}
//         </span>
//       </div>

//       <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
//         {/* LEFT: Resource thumbnail, details and PDF attachment */}
//         <div className="min-w-0">
//           <article className="overflow-hidden rounded-xl border border-[#e2eaee] bg-white">
//             {/* Thumbnail */}
//             <div className="flex min-h-[220px] items-center justify-center bg-[#edf4f6] sm:min-h-[300px]">
//               {thumbnail && !imageFailed ? (
//                 <img
//                   src={resourceAssetUrl(thumbnail)}
//                   alt={item.title}
//                   className="max-h-[420px] w-full object-contain"
//                   onError={() => setImageFailed(true)}
//                 />
//               ) : (
//                 <div className="flex flex-col items-center gap-2 py-12 text-[#7890a1]">
//                   <FileText size={42} />
//                   <span className="text-xs font-semibold">
//                     Publication thumbnail unavailable
//                   </span>
//                 </div>
//               )}
//             </div>

//             {/* Publication details below thumbnail */}
//             <div className="p-5 sm:p-7">
//               <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#079da7]">
//                 <span>{item.type || "Research resource"}</span>

//                 {specialty && (
//                   <>
//                     <span>·</span>
//                     <span>{specialty}</span>
//                   </>
//                 )}
//               </div>

//               <h1 className="mt-3 !text-left text-2xl font-extrabold leading-tight text-[#123c8c] sm:text-3xl">
//                 {item.title}
//               </h1>

//               {item.summary && (
//                 <p className="mt-3 text-sm leading-7 text-[#52677a]">
//                   {item.summary}
//                 </p>
//               )}

//               <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-b border-[#edf1f3] pb-4 text-xs text-[#718292]">
//                 {item.author_name && (
//                   <span className="inline-flex items-center gap-1.5">
//                     <UserRound size={14} />
//                     {item.author_name}
//                     {item.author_qualification
//                       ? ` · ${item.author_qualification}`
//                       : ""}
//                   </span>
//                 )}

//                 {item.author_institution && (
//                   <span>{item.author_institution}</span>
//                 )}

//                 {item.published_at && (
//                   <span className="inline-flex items-center gap-1.5">
//                     <CalendarDays size={14} />
//                     {new Date(item.published_at).toLocaleDateString()}
//                   </span>
//                 )}

//                 {item.doi && <span>DOI: {item.doi}</span>}
//               </div>

//               {/* Abstract */}
//               {item.abstract && (
//                 <section className="mt-6">
//                   <h2 className="!text-left text-lg font-extrabold text-[#123c8c]">
//                     Abstract
//                   </h2>

//                   <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#34445d]">
//                     {item.abstract}
//                   </p>
//                 </section>
//               )}

//               {/* Full details */}
//               {item.content && (
//                 <section className="mt-7">
//                   <h2 className="!text-left text-lg font-extrabold text-[#123c8c]">
//                     Publication Details
//                   </h2>

//                   <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#34445d]">
//                     {item.content}
//                   </div>
//                 </section>
//               )}

//               {/* References */}
//               {item.references_text && (
//                 <section className="mt-7">
//                   <h2 className="!text-left text-lg font-extrabold text-[#123c8c]">
//                     References
//                   </h2>

//                   <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#52677a]">
//                     {item.references_text}
//                   </div>
//                 </section>
//               )}

//               {/* PDF attachment below publication details */}
//               {documentUrl && (
//                 <section className="mt-7 rounded-xl border border-[#dce7ec] bg-[#f7fafb] p-4">
//                   <div className="flex flex-wrap items-center justify-between gap-3">
//                     <div className="flex items-center gap-3">
//                       <div className="grid h-11 w-11 place-items-center rounded-lg bg-[#e8effa] text-[#123c8c]">
//                         <FileText size={23} />
//                       </div>

//                       <div>
//                         <h2 className="text-sm font-extrabold text-[#19314d]">
//                           Attached Publication PDF
//                         </h2>

//                         <p className="mt-1 text-[11px] text-[#718292]">
//                           View the document online or download a copy.
//                         </p>
//                       </div>
//                     </div>

//                     <div className="flex flex-wrap gap-2">
//                       <a
//                         href={resourceAssetUrl(documentUrl)}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="inline-flex items-center gap-2 rounded-lg border border-[#cbd9e1] bg-white px-3 py-2 text-xs font-bold text-[#123c8c] hover:bg-[#f0f5f8]"
//                       >
//                         <ExternalLink size={14} />
//                         View PDF
//                       </a>

//                       <button
//                         type="button"
//                         onClick={download}
//                         disabled={downloadBusy}
//                         className="inline-flex items-center gap-2 rounded-lg bg-[#123c8c] px-3 py-2 text-xs font-bold text-white hover:bg-[#0d2d69] disabled:opacity-60"
//                       >
//                         <Download size={14} />
//                         {downloadBusy ? "Downloading…" : "Download PDF"}
//                       </button>
//                     </div>
//                   </div>
//                 </section>
//               )}

//               {!item.abstract &&
//                 !item.content &&
//                 !item.references_text && (
//                   <p className="mt-6 text-sm text-[#718292]">
//                     No additional publication details were provided.
//                   </p>
//                 )}
//             </div>
//           </article>
//         </div>

//         {/* RIGHT: Related articles and more resources */}
//         <aside className="space-y-5 lg:sticky lg:top-24">
//           <section className="rounded-xl border border-[#e2eaee] bg-white p-4">
//             <div className="flex items-center justify-between gap-2 border-b border-[#edf1f3] pb-3">
//               <h2 className="text-sm font-extrabold text-[#123c8c]">
//                 Related Health Articles
//               </h2>

//               <Link
//                 to="/articles/"
//                 className="text-[10px] font-bold text-[#079da7]"
//               >
//                 View all
//               </Link>
//             </div>

//             <div className="mt-3 space-y-3">
//               {relatedArticles.length ? (
//                 relatedArticles.map((article) => (
//                   <ArticleCard
//                     key={article.id || article.slug}
//                     article={article}
//                   />
//                 ))
//               ) : (
//                 <p className="text-xs leading-5 text-[#718292]">
//                   No matching health articles are available yet.
//                   Browse the Health Topics library for more articles.
//                 </p>
//               )}
//             </div>
//           </section>

//           <section className="rounded-xl border border-[#e2eaee] bg-white p-4">
//             <div className="flex items-center justify-between gap-2 border-b border-[#edf1f3] pb-3">
//               <h2 className="text-sm font-extrabold text-[#123c8c]">
//                 More Resources
//               </h2>

//               <Link
//                 to="/resources/"
//                 className="text-[10px] font-bold text-[#079da7]"
//               >
//                 View all
//               </Link>
//             </div>

//             <div className="mt-1">
//               {moreResources.length ? (
//                 moreResources.map((resource) => (
//                   <RelatedResource
//                     key={resource.id}
//                     resource={resource}
//                   />
//                 ))
//               ) : (
//                 <p className="py-3 text-xs text-[#718292]">
//                   More published resources will appear here.
//                 </p>
//               )}
//             </div>
//           </section>
//         </aside>
//       </div>
//     </main>
//   );
// }
