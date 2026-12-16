import axiosApi from "./axios";

/* ------------------------------------------------------------------
   Community + auth API.
   Real endpoints (see backend/routes/community.js):
     POST /auth/register  POST /auth/login
     GET/POST /community/posts   GET /community/posts/:id
     POST /community/posts/:id/comments   POST /community/vote
     POST /community/report      DELETE /community/posts/:id
   If the backend is not deployed yet (network error / 404) every call
   falls back to a browser-only DEMO store so the UI can be tested.
------------------------------------------------------------------- */
const TOKEN_KEY = "ghs_token";
const USER_KEY = "ghs_user";
const DEMO_USERS = "ghs_demo_users";
const DEMO_POSTS = "ghs_demo_posts";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) || "";
export const getStoredUser = () => { try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); } catch { return null; } };
export const storeSession = ({ token, user }) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); };
export const clearSession = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); };

let demoMode = false;
export const isDemoMode = () => demoMode;

const authConfig = () => {
  const token = getStoredToken();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

async function withFallback(real, demo) {
  try {
    const result = await real();
    demoMode = false;
    return result;
  } catch (error) {
    if (!error.response || error.response.status === 404) { demoMode = true; return demo(); }
    throw new Error(error.response?.data?.message || error.message);
  }
}

/* ---------- demo store helpers (localStorage, DEMO ONLY) ---------- */
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || "") ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const newId = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const sha = async (text) => {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
};
const score = (votes = {}) => Object.values(votes).reduce((sum, value) => sum + value, 0);
const shapePost = (post, user) => ({
  id: post.id, board: post.board, title: post.title, body: post.body, flair: post.flair,
  author_name: post.author_name, author_role: post.author_role, verified: !!post.verified,
  created_at: post.created_at, score: score(post.votes), my_vote: user ? post.votes[user.id] || 0 : 0,
  comment_count: post.comments.length, is_mine: user ? post.author_id === user.id : false,
});

/* ---------------------------- auth ---------------------------- */
export async function registerUser({ name, email, password, role }) {
  return withFallback(
    async () => (await axiosApi.post("/auth/register", { name, email, password, role })).data,
    async () => {
      const users = read(DEMO_USERS, []);
      if (users.some((u) => u.email === email.toLowerCase())) throw new Error("An account with this email already exists.");
      const user = { id: newId(), name, email: email.toLowerCase(), role, verified: false, hash: await sha(password) };
      write(DEMO_USERS, [...users, user]);
      const { hash, ...safe } = user;
      return { token: `demo-${user.id}`, user: safe };
    }
  );
}

export async function loginUser({ email, password }) {
  return withFallback(
    async () => (await axiosApi.post("/auth/login", { email, password })).data,
    async () => {
      const user = read(DEMO_USERS, []).find((u) => u.email === email.toLowerCase());
      if (!user || user.hash !== (await sha(password))) throw new Error("Incorrect email or password.");
      const { hash, ...safe } = user;
      return { token: `demo-${user.id}`, user: safe };
    }
  );
}

/* --------------------------- community --------------------------- */
export async function listPosts({ board, sort = "hot", flair = "", q = "" }, user) {
  return withFallback(
    async () => (await axiosApi.get("/community/posts", { params: { board, sort, flair, q }, ...authConfig() })).data.posts || [],
    async () => read(DEMO_POSTS, []).filter((p) => p.board === board).map((p) => shapePost(p, user))
  );
}

export async function createPost({ board, title, body, flair }, user) {
  return withFallback(
    async () => (await axiosApi.post("/community/posts", { board, title, body, flair }, authConfig())).data.post,
    async () => {
      const post = { id: newId(), board, title, body, flair, author_id: user.id, author_name: user.name, author_role: user.role, verified: false, created_at: new Date().toISOString(), votes: { [user.id]: 1 }, comments: [] };
      write(DEMO_POSTS, [post, ...read(DEMO_POSTS, [])]);
      return shapePost(post, user);
    }
  );
}

export async function getThread(id, user) {
  return withFallback(
    async () => (await axiosApi.get(`/community/posts/${id}`, authConfig())).data.comments || [],
    async () => {
      const post = read(DEMO_POSTS, []).find((p) => String(p.id) === String(id));
      return (post?.comments || []).map((c) => ({ ...c, score: score(c.votes), my_vote: user ? c.votes[user.id] || 0 : 0 }));
    }
  );
}

export async function addComment(postId, { body, parent_id = null }, user) {
  return withFallback(
    async () => (await axiosApi.post(`/community/posts/${postId}/comments`, { body, parent_id }, authConfig())).data,
    async () => {
      const posts = read(DEMO_POSTS, []);
      const post = posts.find((p) => String(p.id) === String(postId));
      if (!post) throw new Error("Post not found.");
      post.comments.push({ id: newId(), parent_id, body, author_id: user.id, author_name: user.name, author_role: user.role, verified: false, created_at: new Date().toISOString(), votes: { [user.id]: 1 } });
      write(DEMO_POSTS, posts);
      return { ok: true };
    }
  );
}

export async function castVote({ type, id, postId, value }, user) {
  return withFallback(
    async () => (await axiosApi.post("/community/vote", { type, id, value }, authConfig())).data,
    async () => {
      const posts = read(DEMO_POSTS, []);
      const post = posts.find((p) => String(p.id) === String(type === "post" ? id : postId));
      const target = type === "post" ? post : post?.comments.find((c) => String(c.id) === String(id));
      if (!target) throw new Error("Item not found.");
      if (target.votes[user.id] === value) delete target.votes[user.id]; else target.votes[user.id] = value;
      write(DEMO_POSTS, posts);
      return { score: score(target.votes), my_vote: target.votes[user.id] || 0 };
    }
  );
}

export async function reportItem({ type, id, reason }) {
  return withFallback(
    async () => (await axiosApi.post("/community/report", { type, id, reason }, authConfig())).data,
    async () => ({ ok: true })
  );
}

export async function deletePost(id, user) {
  return withFallback(
    async () => (await axiosApi.delete(`/community/posts/${id}`, authConfig())).data,
    async () => {
      write(DEMO_POSTS, read(DEMO_POSTS, []).filter((p) => !(String(p.id) === String(id) && p.author_id === user.id)));
      return { ok: true };
    }
  );
}
