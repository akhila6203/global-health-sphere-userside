import { API_ORIGIN } from "../api/axios";
import { categories as fallbackCategories } from "../data/categories";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";

import { detectCountry } from "./detectCountry";   // ← ADD

const slugify = (value = "") =>
  String(value)
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const fallbackIconBySlug = new Map(
  fallbackCategories.map((item) => [item.slug, item.icon])
);

const makeImageUrl = (value) => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  return `${API_ORIGIN}${value.startsWith("/") ? "" : "/"}${value}`;
};

const flattenChildren = (nodes = [], depth = 0) =>
  nodes.flatMap((node) => [
    {
      id: Number(node.id),
      name: node.englishTitle || node.name,
      slug: slugify(node.englishTitle || node.name),
      depth,
    },
    ...flattenChildren(node.children || [], depth + 1),
  ]);

export function mapApiCategories(rows = [], tree = []) {
  return rows
    .filter((row) => Number(row.status) === 1)
    .map((row) => {
      const hierarchy = tree.find((node) => Number(node.id) === Number(row.id));
      const title = row.english_title || row.name;
      const slug = row.slug || slugify(title);
      const subtopicItems = flattenChildren(hierarchy?.children || []);
      return {
        id: Number(row.id),
        title,
        name: title,
        slug,
        icon: fallbackIconBySlug.get(slug) || fallbackIconBySlug.get(slugify(row.name)) || PublicOutlinedIcon,
        description: row.description || "",
        color: row.color || "#079da7",
        subtopicItems,
        subtopics: subtopicItems.map((item) => item.name),
      };
    });
}


const mapFaqs = (value) => {
  let faqs = value;

  // Handle JSON string returned by API
  if (typeof faqs === "string") {
    try {
      faqs = JSON.parse(faqs);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(faqs)) return [];

  return faqs
    .filter(
      (faq) =>
        faq &&
        String(faq.question || "").trim() &&
        String(faq.answer || "").trim()
    )
    .map((faq) => ({
      question: String(faq.question).trim(),
      answer: String(faq.answer).trim(),
    }));
};


export function mapApiPost(post, categories = []) {
  const category = categories.find(
    (item) => Number(item.id) === Number(post.root_category_id || post.category_id || post.category)
  );
  const title = post.title || "Untitled article";
  const created = post.published_at || post.created_at || post.updated_at;
  const date = created
    ? new Date(created).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";
  const plainContent = String(post.content || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const tags = Array.isArray(post.tags)
    ? post.tags
    : String(post.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean);
  const minutes = Math.max(1, Math.ceil((plainContent || post.excerpt || "").split(/\s+/).length / 200));
  const mapGalleryImage = (item) => {
  const value =
    typeof item === "string"
      ? item
      : item?.url || item?.image || item?.src || item?.path || item?.image_url || "";

  return value ? makeImageUrl(value) : "";
};


  return {
    id: post.id,
    slug: `${slugify(post.slug || title)}-${post.id}`,
    title,
    content: post.content || "",
    excerpt: post.excerpt || plainContent.slice(0, 220),
    faqs: mapFaqs(post.faqs || post.faqs_json),
    image: makeImageUrl(post.cover || post.image),
    gallery: (Array.isArray(post.gallery) ? post.gallery : [])
  .map(mapGalleryImage)
  .filter(Boolean),
    cover: makeImageUrl(post.cover || post.image),
    date,
    created_at: post.created_at,
    published_at: post.published_at,
    readTime: `${minutes} min read`,
    category: category?.title || post.category_name || "Health",
    categorySlug: category?.slug || "",
    categoryId: Number(post.root_category_id || post.category_id || post.category) || null,
    subcategory_id: post.subcategory_id == null ? null : Number(post.subcategory_id),
    inner_subcategory_id: post.inner_subcategory_id == null ? null : Number(post.inner_subcategory_id),
    tags,
    format: "Health Article",
    // country: "Global",
    country: detectCountry(post, tags),
    sourceTypes: [],
    author: post.author_name || "Editorial Team",
    reviewer: "",
    views: Number(post.views || 0),
    featured: Boolean(post.featured),
    trending: Boolean(post.trending),
    status: post.status,
    language: post.language || "en",
  };
}
