import { countries } from "../data/countries";

const norm = (value) => String(value || "").toLowerCase().replace(/^country\s*[:\-]\s*/, "").trim();

// Decide which country an API post belongs to.
// 1) post.country column (recommended – see backend SQL)  2) a tag such as "India" or "country:india".
export function detectCountry(post = {}, tags = []) {
  const candidates = [post.country, ...tags].map(norm).filter(Boolean);
  for (const candidate of candidates) {
    const match = countries.find(
      (item) => norm(item.name) === candidate || norm(item.label) === candidate || item.slug === candidate
    );
    if (match) return match.name;
  }
  return "Global";
}
