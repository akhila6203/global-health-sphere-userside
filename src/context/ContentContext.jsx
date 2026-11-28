import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getCategories, getCategoryTree, getPublicPosts } from "../api/contentApi";
import { mapApiCategories, mapApiPost } from "../utils/contentMapper";

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadContent = async () => {
    setLoading(true);
    setError("");
    try {
      const [postResult, categoryResult, treeResult] = await Promise.allSettled([
        getPublicPosts(),
        getCategories(),
        getCategoryTree(),
      ]);

      if (postResult.status === "fulfilled") {
        // Public GET /api/posts returns Published posts only.
        setPosts(postResult.value);
      } else {
        setPosts([]);
        throw postResult.reason;
      }

      const categoryRows = categoryResult.status === "fulfilled" ? categoryResult.value : [];
      const categoryTree = treeResult.status === "fulfilled" ? treeResult.value : [];
      setCategories(mapApiCategories(categoryRows, categoryTree));
      if (categoryResult.status === "rejected") {
        console.error("Category API error:", categoryResult.reason);
      }
    } catch (err) {
      console.error("Public content API error:", err);
      setError(err?.response?.data?.message || err.message || "Unable to load published content.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const articles = useMemo(
    () => posts.map((post) => mapApiPost(post, categories)),
    [posts, categories]
  );

  const value = useMemo(
    () => ({ posts, articles, categories, loading, error, refreshContent: loadContent }),
    [posts, articles, categories, loading, error]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useContent must be used inside ContentProvider.");
  return context;
}
