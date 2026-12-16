import axiosApi, { API_ORIGIN } from "./axios";

export const getResources = async (params = {}) => {
  const { data } = await axiosApi.get("/ghs/resources", { params });
  return data.resources || [];
};

export const getJournals = async () => {
  const { data } = await axiosApi.get("/ghs/journals");
  return data.journals || [];
};

export const getJournalIssues = async (journalId) => {
  const { data } = await axiosApi.get(`/ghs/journals/${journalId}/issues`);
  return data.issues || [];
};

export const getResourceBySlug = async (slug) => {
  const { data } = await axiosApi.get(`/ghs/resources/${encodeURIComponent(slug)}`);
  return data.resource;
};

export const submitResearch = async (formData) => {
  const { data } = await axiosApi.post("/ghs/research-submissions", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const resourceAssetUrl = (url) => {
  if (!url) return "";
  const value = String(url).trim();
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(value)) {
    const pathname = value.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, "");
    return `${API_ORIGIN}${pathname}`;
  }
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `${window.location.protocol}${value}`;
  return `${API_ORIGIN}${value.startsWith("/") ? value : `/${value}`}`;
};

export const downloadResourceAsset = async (url, filename = "resource-document") => {
  if (!url) return;
  const { data, headers } = await axiosApi.get(resourceAssetUrl(url), { responseType: "blob" });
  const contentType = headers?.["content-type"] || "application/octet-stream";
  const blob = new Blob([data], { type: contentType });
  const objectUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename || "resource-document";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(objectUrl);
};

export const isImageAsset = (url = "") => /\.(png|jpe?g|webp|gif|avif)(?:[?#].*)?$/i.test(String(url));
const normalized = (value = "") => String(value).trim().toLowerCase();

export const getResourceCollection = (resource = {}) => {
  const category = normalized(resource.category);
  const specialty = normalized(resource.specialty);
  if (/\[phd resource\]|phd[- ]?resources?|phd research|doctoral research/.test(`${category} ${specialty}`)) return "phd";
  if (/\[journal article\]|journal[- ]?resources?|journal article|journal publication/.test(`${category} ${specialty}`) || resource.journal_id) return "journals";
  return "general";
};

export const cleanResourceSpecialty = (value = "") => String(value)
  .replace(/^\s*\[(?:phd resource|journal article)\]\s*/i, "")
  .trim();

export const getResourceThumbnail = (resource = {}) => {
  if (resource.cover_url) return resource.cover_url;
  if (isImageAsset(resource.pdf_url)) return resource.pdf_url;
  try {
    const files = typeof resource.supporting_files === "string"
      ? JSON.parse(resource.supporting_files)
      : resource.supporting_files;
    if (Array.isArray(files)) {
      const imageEntry = files.find((entry) => isImageAsset(typeof entry === "string" ? entry : entry?.url || entry?.path || entry?.file_url || ""));
      if (typeof imageEntry === "string") return imageEntry;
      return imageEntry?.url || imageEntry?.path || imageEntry?.file_url || "";
    }
  } catch { /* Older records may contain non-JSON text. */ }
  return "";
};
