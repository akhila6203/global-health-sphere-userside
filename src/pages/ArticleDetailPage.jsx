
import { Link, useParams } from "react-router-dom";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import DOMPurify from "dompurify";
import { useContent } from "../context/ContentContext";


// Insert gallery images between article paragraphs.
// Two images appear side by side.
// A single remaining image appears full width.
function insertGalleryImages(content, gallery = []) {
  const html = String(content || "");
  const images = Array.isArray(gallery)
    ? gallery.filter(Boolean)
    : [];

  if (!html || images.length === 0) {
    return html;
  }

  let paragraphCount = 0;
  let imageIndex = 0;

  const createGalleryGroup = () => {
    const remainingImages = images.slice(
      imageIndex,
      imageIndex + 2
    );

    imageIndex += remainingImages.length;

    const imageItems = remainingImages
      .map(
        (image) => `
          <figure class="${
            remainingImages.length === 1
              ? "col-span-2"
              : ""
          } !my-0 min-w-0">
            <img
              src="${image}"
              alt="Article gallery image"
              loading="lazy"
              class="!my-0 h-64 w-full rounded-xl object-cover"
            />
          </figure>
        `
      )
      .join("");

    return `
      <div class="my-8 grid grid-cols-2 gap-4">
        ${imageItems}
      </div>
    `;
  };

  const parts = html.split(/(<\/p\s*>)/i);

  const updatedParts = parts.map((part) => {
    if (/<\/p\s*>/i.test(part)) {
      paragraphCount += 1;

      if (
        paragraphCount % 2 === 0 &&
        imageIndex < images.length
      ) {
        return `${part}${createGalleryGroup()}`;
      }
    }

    return part;
  });

  // Display remaining images at the end of the article.
  while (imageIndex < images.length) {
    updatedParts.push(createGalleryGroup());
  }

  return updatedParts.join("");
}


export default function ArticleDetailPage() {
  const { slug } = useParams();

 const {
  articles,
  categories,
  loading,
  error,
} = useContent();
  const article = articles.find(
    (item) => item.slug === slug
  );

  // Latest 8 articles, excluding the current article.
  const latestArticles = [...articles]
    .filter((item) => item.id !== article?.id)
    .sort((a, b) => {
      const dateA = new Date(
        a.createdAt ||
        a.created_at ||
        a.publishedAt ||
        a.published_at ||
        0
      ).getTime();

      const dateB = new Date(
        b.createdAt ||
        b.created_at ||
        b.publishedAt ||
        b.published_at ||
        0
      ).getTime();

      return (dateB || 0) - (dateA || 0);
    })
    .slice(0, 8);

  // Get 5 unique health topics from article categories.
  // Get all categories from the API.
const healthTopics = [
  ...new Map(
    (categories || [])
      .filter((item) => item && (item.name || item.title))
      .map((item) => [
        item.slug || item.name || item.title,
        {
          name: item.name || item.title || item.english_title,
          slug: item.slug,
        },
      ])
  ).values(),
].slice(0, 10);
  // const healthTopics = [
  //   ...new Map(
  //     articles
  //       .filter((item) => item.category)
  //       .map((item) => [
  //         item.categorySlug || item.category,
  //         {
  //           name: item.category,
  //           slug: item.categorySlug,
  //         },
  //       ])
  //   ).values(),
  // ].slice(0, 5);

  if (loading) {
    return (
      <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-12 lg:w-[calc(100%-4rem)]">
        <p className="text-sm font-semibold text-[#52647a]">
          Loading article...
        </p>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-12 lg:w-[calc(100%-4rem)]">
        <h1 className="text-2xl font-extrabold text-[#123c8c]">
          Article not found
        </h1>

        <Link
          className="mt-3 inline-flex text-sm font-bold text-[#079da7]"
          to="/articles/"
        >
          Back to articles
        </Link>
      </main>
    );
  }

  // Display the creator name returned by the backend.
  const authorName =
    article.author ||
    article.authorName ||
    article.author_name ||
    article.createdBy ||
    article.created_by ||
    "Author";

  // Add gallery images to the article HTML before sanitizing it.
  const articleHtml = insertGalleryImages(
    article.content || article.excerpt || "",
    article.gallery || []
  );

  const articleContent = DOMPurify.sanitize(
    articleHtml,
    {
      ADD_ATTR: ["loading"],
    }
  );

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-8 lg:w-[calc(100%-4rem)]">

      {/* Breadcrumb */}
      <div className="mb-6 text-sm text-[#52647a]">
        <Link
          to="/"
          className="transition-colors hover:text-[#079da7]"
        >
          Home
        </Link>

        <span className="mx-2">/</span>

        <Link
          to="/health/"
          className="transition-colors hover:text-[#079da7]"
        >
          Health Topics
        </Link>

        <span className="mx-2">/</span>

        <span>{article.category}</span>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">

        {/* Main article */}
        <article className="min-w-0">

          {/* Back to category */}
          <Link
            to={
              article.categorySlug
                ? `/${article.categorySlug}/`
                : "/articles/"
            }
            className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#123c8c] transition-colors hover:text-[#079da7]"
          >
            <ArrowBackRoundedIcon fontSize="small" />
            {article.category || "All articles"}
          </Link>

          {/* Centered article title */}
          <h1 className="mt-3 text-center text-3xl font-extrabold leading-tight text-[#123c8c] sm:text-4xl lg:text-[42px]">
            {article.title}
          </h1>

          {/* Author, date and reading time */}
          <div className="my-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-[#52647a]">
            <span>
              By{" "}
              <b className="text-[#123c8c]">
                {authorName}
              </b>
            </span>

            {article.date && (
              <span>{article.date}</span>
            )}

            {article.readTime && (
              <span className="inline-flex items-center gap-1">
                <AccessTimeRoundedIcon fontSize="small" />
                {article.readTime}
              </span>
            )}
          </div>

          {/* Main cover image */}
          {article.image && (
            <img
              className="mb-8 max-h-[520px] w-full rounded-xl object-cover"
              src={article.image}
              alt={article.title}
            />
          )}

          {/* Article description and gallery images */}
          <div
            className="
              article-description
              mx-auto max-w-4xl
              text-base leading-[1.85] text-[#172a43]

              [&_h1]:mb-4
              [&_h1]:mt-9
              [&_h1]:text-3xl
              [&_h1]:font-extrabold
              [&_h1]:text-[#123c8c]

              [&_h2]:mb-3
              [&_h2]:mt-9
              [&_h2]:text-2xl
              [&_h2]:font-extrabold
              [&_h2]:text-[#123c8c]

              [&_h3]:mb-3
              [&_h3]:mt-7
              [&_h3]:text-xl
              [&_h3]:font-bold
              [&_h3]:text-[#123c8c]

              [&_p]:mb-5

              [&_ul]:mb-5
              [&_ul]:list-disc
              [&_ul]:pl-7

              [&_ol]:mb-5
              [&_ol]:list-decimal
              [&_ol]:pl-7

              [&_li]:mb-3

              [&_img]:mx-auto
              [&_img]:my-8
              [&_img]:h-auto
              [&_img]:max-w-full
              [&_img]:rounded-xl

              [&_figure]:my-8

              [&_figcaption]:mt-2
              [&_figcaption]:text-center
              [&_figcaption]:text-sm
              [&_figcaption]:text-[#52647a]

              [&_blockquote]:my-6
              [&_blockquote]:border-l-4
              [&_blockquote]:border-[#079da7]
              [&_blockquote]:pl-5
              [&_blockquote]:italic

              [&_a]:font-semibold
              [&_a]:text-[#079da7]
              [&_a:hover]:underline

              [&_table]:my-6
              [&_table]:w-full
              [&_table]:border-collapse

              [&_th]:border
              [&_th]:border-[#e5edf0]
              [&_th]:bg-[#f4f8f8]
              [&_th]:p-3
              [&_th]:text-left

              [&_td]:border
              [&_td]:border-[#e5edf0]
              [&_td]:p-3
            "
            dangerouslySetInnerHTML={{
              __html: articleContent,
            }}
          />

          
          {/* Frequently Asked Questions */}
          {Array.isArray(article.faqs) && article.faqs.length > 0 && (
            <section className="mx-auto mt-12 max-w-4xl">
              <div className="mb-6">
                <span className="mb-2 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">
                  Common Questions
                </span>

                <h2 className="text-2xl font-extrabold text-[#123c8c] sm:text-3xl">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3">
                {article.faqs.map((faq, index) => (
                  <details
                    key={index}
                    className="group overflow-hidden rounded-lg"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-[#eef7f7] px-3 py-2 transition-colors hover:bg-[#e2f1f1] [&::-webkit-details-marker]:hidden">
                      <span className="text-base font-bold leading-6 text-[#123c8c]">
                        {faq.question}
                      </span>

                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xl font-semibold text-[#079da7]">
                        <span className="group-open:hidden">+</span>
                        <span className="hidden group-open:inline">−</span>
                      </span>
                    </summary>

                    <div className="bg-[#f8fbfb] px-5 py-4 text-sm leading-7 text-[#52647a]">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

        </article>

        {/* Right sidebar */}
        <aside className="space-y-6 self-start lg:sticky lg:top-28">

          {/* Latest 8 articles */}
          <div className="rounded-xl border border-[#e5edf0] bg-white p-5">

            <span className="mb-4 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">
              Recently published Articles
            </span>

            {/* <h2 className="mb-4 text-xl font-extrabold text-[#123c8c]">
              Latest Articles
            </h2> */}

            <div className="space-y-4">

              {latestArticles.map((item) => (
                <Link
                  key={item.id}
                  to={`/article/${item.slug}/`}
                  className="group flex gap-3 border-b border-[#edf1f3] pb-4 last:border-0 last:pb-0"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-16 w-20 shrink-0 rounded-lg object-cover"
                    />
                  )}

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#26384f] transition-colors group-hover:text-[#079da7]">
                      {item.title}
                    </h3>

                    {item.date && (
                      <p className="mt-1 text-xs text-[#718096]">
                        {item.date}
                      </p>
                    )}
                  </div>
                </Link>
              ))}

              {latestArticles.length === 0 && (
                <p className="text-sm text-[#52647a]">
                  No other articles available.
                </p>
              )}

            </div>

            <Link
              to="/articles/"
              className="mt-5 inline-block text-sm font-bold text-[#123c8c] hover:underline"
            >
              View All Articles →
            </Link>
          </div>

          {/* 5 health topics */}
          <div className="rounded-xl border border-[#e5edf0] bg-white p-5">

            <span className="mb-4 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">
              Explore  Health Topics
            </span>

            {/* <h2 className="mb-4 text-xl font-extrabold text-[#123c8c]">
              Health Topics
            </h2> */}

            <div className="space-y-3">

              {healthTopics.map((topic) => (
                <Link
                  key={topic.slug || topic.name}
                  to={
                    topic.slug
                      ? `/${topic.slug}/`
                      : "/health/"
                  }
                  className="flex items-center justify-between border-b border-[#edf1f3] pb-3 text-sm font-semibold text-[#26384f] transition-colors last:border-0 hover:text-[#079da7]"
                >
                  <span>{topic.name}</span>
                  <span className="text-[#079da7]">→</span>
                </Link>
              ))}

              {healthTopics.length === 0 && (
                <p className="text-sm text-[#52647a]">
                  No health topics available.
                </p>
              )}

            </div>

            <Link
              to="/health/"
              className="mt-4 inline-block text-sm font-bold text-[#123c8c] hover:underline"
            >
              View All Topics →
            </Link>
          </div>

        </aside>
      </div>
    </main>
  );
}


















// import { Link, useParams } from "react-router-dom";
// import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
// import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
// import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
// import ArticleCard from "../components/ArticleCard";
// import DOMPurify from "dompurify";
// import { useContent } from "../context/ContentContext";

// export default function ArticleDetailPage() {
//   const { slug } = useParams();
//   const { articles, loading, error } = useContent();
//   const article = articles.find((item) => item.slug === slug);
//   const related = article
//     ? articles.filter((item) => item.id !== article.id && item.categoryId === article.categoryId).slice(0, 3)
//     : [];

//   if (loading) return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-12 lg:w-[calc(100%-4rem)]"><p className="text-sm font-semibold text-[#52647a]">Loading article...</p></main>;
//   if (error || !article) return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-12 lg:w-[calc(100%-4rem)]"><h1 className="text-2xl font-extrabold text-[#123c8c]">Article not found</h1><Link className="mt-3 inline-flex text-sm font-bold text-[#079da7]" to="/articles/">Back to articles</Link></main>;

//   return (
//     <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-8 lg:w-[calc(100%-4rem)]">
//       <div className="mb-6 text-sm text-[#52647a]"><Link to="/">Home</Link><span className="mx-2">/</span><Link to="/health/">Health Topics</Link><span className="mx-2">/</span><span>{article.category}</span></div>
//       <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-10 max-lg:grid-cols-1">
//         <article className="min-w-0">
//           <Link to={article.categorySlug ? `/${article.categorySlug}/` : "/articles/"} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#123c8c]"><ArrowBackRoundedIcon /> {article.category || "All articles"}</Link>
//           <span className="inline-block rounded-full bg-[#eaf8f7] px-3 py-2 text-xs font-extrabold text-[#087f89]">{article.category} · {article.format}</span>
//           <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#123c8c] md:text-4xl">{article.title}</h1>
//           {article.excerpt && <p className="mx-auto my-5 max-w-3xl text-center text-lg leading-relaxed text-[#26384f]">{article.excerpt}</p>}
//           <div className="my-5 flex flex-wrap justify-center gap-4 text-sm text-[#52647a]">
//             <span>By <b>{article.author}</b></span><span>{article.date}</span><span><AccessTimeRoundedIcon /> {article.readTime}</span>
//           </div>
//           {article.image && <img className="mb-8 max-h-[520px] w-full rounded-xl object-cover" src={article.image} alt={article.title} />}
//           <div
//             className="mx-auto max-w-4xl whitespace-pre-wrap text-base leading-[1.85] text-[#172a43] [&_h2]:mb-3 [&_h2]:mt-9 [&_h2]:text-center [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#123c8c] [&_p]:mb-5 [&_li]:mb-3"
//             dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.content || article.excerpt || "") }}
//           />
//           <section className="mt-6 flex gap-3 rounded-xl border border-[#dcefee] bg-[#effafa] p-5 text-[#079da7]">
//             <VerifiedUserOutlinedIcon />
//             <div><b>Editorial information</b><p>Author: {article.author}<br />Published: {article.date}</p><small>Content is provided for general awareness and education. Consult a qualified healthcare professional for personal medical guidance.</small></div>
//           </section>
//         </article>
//         <aside className="sticky top-32 self-start max-lg:hidden">
//           <div className="rounded-xl border border-[#e5edf0] p-5">
//             <span className="mb-2 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">In this article</span>
//             <h3 className="font-extrabold text-[#123c8c]">Explore health knowledge</h3>
//             <p className="mt-2 text-sm leading-6 text-[#52647a]">Read related awareness articles and browse other topics in the Global Health Sphere library.</p>
//             <Link className="mt-3 block text-sm font-bold text-[#079da7]" to="/health/">Browse Health Topics →</Link>
//             <Link className="mt-3 block text-sm font-bold text-[#079da7]" to="/articles/">All Articles →</Link>
//           </div>
//         </aside>
//       </div>
//       {related.length > 0 && (
//         <section className="mt-16">
//           <div className="mb-7 text-center"><span className="mb-2 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">Continue reading</span><h2 className="text-2xl font-extrabold text-[#123c8c]">Related Articles</h2></div>
//           <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">{related.map((item) => <ArticleCard key={item.id} article={item} />)}</div>
//         </section>
//       )}
//     </main>
//   );
// }













// import { Link, useParams } from "react-router-dom";
// import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
// import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
// import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
// import { articles } from "../data/articles";
// import ArticleCard from "../components/ArticleCard";

// export default function ArticleDetailPage() {
//   const { slug } = useParams();
//   const article = articles.find(item=>item.slug===slug);
//   if(!article) return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)] py-12 max-md:py-8"><h1>Article not found</h1><Link to="/articles/">Back to articles</Link></main>;
//   const ownSlugs = article.categorySlugs || [article.categorySlug];
//   const related = articles.filter(item=>item.slug!==slug && ((item.categorySlugs || [item.categorySlug]).some(s=>ownSlugs.includes(s)) || item.country===article.country)).slice(0,3);
//   return <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)] py-8">
//     <div className="mb-6 text-sm text-[#52647a]"><Link to="/">Home</Link><span>/</span><Link to="/health/">Health Topics</Link><span>/</span><span>{article.category}</span></div>
//     <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-10 max-lg:grid-cols-1"><article className="min-w-0">
//       <Link to={`/${article.categorySlug}/`} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#123c8c]"><ArrowBackRoundedIcon/> {article.category}</Link>
//       <span className="inline-block rounded-full bg-[#eaf8f7] px-3 py-2 text-xs font-extrabold text-[#087f89]">{article.number || article.category.toUpperCase()} · {article.format}</span>
//       <h1>{article.title}</h1><p className="mx-auto my-5 max-w-3xl text-center text-lg leading-relaxed text-[#26384f]">{article.excerpt}</p>
//       <div className="my-5 flex flex-wrap justify-center gap-4 text-sm text-[#52647a]"><span>By <b>{article.author}</b></span><span>{article.date}</span><span><AccessTimeRoundedIcon/> {article.readTime}</span></div>
//       <img className="mb-8 w-full overflow-hidden rounded-xl" src={article.image} alt=""/>
//       <div className="mx-auto max-w-4xl text-[1em] leading-[1.85] text-[#172a43] [&_h2]:mb-3 [&_h2]:mt-9 [&_h2]:text-center [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#123c8c] [&_p]:mb-5 [&_p]:text-[#172a43] [&_li]:mb-3 [&_li]:pl-1 [&_li::marker]:text-[#079da7]">
//         {article.sections.map((section,index)=><section key={index}><h2>{section.heading}</h2>{section.intro && <p>{section.intro}</p>}{section.paragraphs?.map((p,i)=><p key={i}>{p}</p>)}{section.bullets && <ul>{section.bullets.map(([heading,body])=><li key={heading}><b>{heading}:</b> {body}</li>)}</ul>}</section>)}
//       </div>
//       {article.references && <section className="mt-6 rounded-xl border border-[#e0edf0] bg-[#f3f9fb] p-5"><h2>Reliable Sources & References</h2><ul>{article.references.map(ref=><li key={ref}>{ref}</li>)}</ul></section>}
//       {article.disclaimer && <section className="mt-6 rounded-xl border border-[#f1e4bd] bg-[#fff9e9] p-5"><h2>Awareness Note & Disclaimer</h2><p>{article.disclaimer}</p></section>}
//       <section className="mt-6 flex gap-3 rounded-xl border border-[#dcefee] bg-[#effafa] p-5 text-[#079da7]"><VerifiedUserOutlinedIcon/><div><b>Editorial information</b><p>Author: {article.author}<br/>Medical reviewer: {article.reviewer}<br/>Published: {article.date}</p><small>Content is provided for general awareness and education. Consult a qualified healthcare professional for personal medical guidance.</small></div></section>
//     </article>
//     <aside className="sticky top-32 self-start max-lg:hidden"><div className="rounded-xl border border-[#e5edf0] p-5"><span className="mb-2 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">In this article</span><h3>Explore health knowledge</h3><p>Read related awareness articles and browse other topics in the Global Health Sphere library.</p><Link to="/heart-diabetes/">Heart & Diabetes <span>→</span></Link><Link to="/diseases/">Diseases & Conditions <span>→</span></Link><Link to="/articles/">All Articles <span>→</span></Link></div></aside></div>
//     {related.length>0 && <section className="mt-16"><div className="mb-7 flex flex-col items-center justify-center gap-3 text-center"><div><span className="mb-2 block text-xs font-black uppercase tracking-[.18em] text-[#079da7]">Continue reading</span><h2>Related Articles</h2></div></div><div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">{related.map(item=><ArticleCard key={item.id} article={item}/>)}</div></section>}
//   </main>;
// }

