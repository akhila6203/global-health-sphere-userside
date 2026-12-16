import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import { BOARDS, REDDIT_URL } from "../../data/community";
import { useAuth } from "../../context/AuthContext";
import {
  addComment, castVote, createPost, deletePost, getThread, isDemoMode, listPosts, reportItem,
} from "../../api/communityApi";

const field = "w-full min-w-0 rounded-xl border border-[#dce8ed] bg-white px-4 py-3 text-sm font-semibold text-[#19314d] outline-none transition focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";
const roleLabel = { healthcare_professional: "Healthcare professional", patient_caregiver: "Patient / caregiver", reader: "Reader" };

const timeAgo = (iso) => {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  const units = [["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60]];
  for (const [label, size] of units) if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
  return "just now";
};
const hotRank = (post) => post.score / Math.pow((Date.now() - new Date(post.created_at).getTime()) / 3600000 + 2, 1.5);

function Author({ item }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1 text-xs text-[#52647a]">
      <b className="text-[#172a43]">{item.author_name}</b>
      {item.verified ? (
        <span className="inline-flex items-center gap-0.5 font-bold text-[#079da7]"><VerifiedRoundedIcon sx={{ fontSize: 14 }} /> Verified</span>
      ) : item.author_role && item.author_role !== "reader" ? (
        <span>· {roleLabel[item.author_role]} (unverified)</span>
      ) : null}
      <span>· {timeAgo(item.created_at)}</span>
    </span>
  );
}

function VoteColumn({ score, myVote, onVote, horizontal = false }) {
  const base = "grid h-8 w-8 place-items-center rounded-md transition hover:bg-[#eaf8f7]";
  return (
    <div className={`flex items-center gap-1 ${horizontal ? "flex-row" : "flex-col"}`}>
      <button type="button" aria-label="Upvote" aria-pressed={myVote === 1} onClick={() => onVote(1)} className={`${base} ${myVote === 1 ? "text-[#079da7]" : "text-[#7b8da0]"}`}><ArrowUpwardRoundedIcon fontSize="small" /></button>
      <span className="min-w-[1.5rem] text-center text-sm font-extrabold text-[#123c8c]">{score}</span>
      <button type="button" aria-label="Downvote" aria-pressed={myVote === -1} onClick={() => onVote(-1)} className={`${base} ${myVote === -1 ? "text-[#c0392b]" : "text-[#7b8da0]"}`}><ArrowDownwardRoundedIcon fontSize="small" /></button>
    </div>
  );
}

function LoginPrompt({ text = "Log in to join the discussion." }) {
  const { pathname } = useLocation();
  const redirect = encodeURIComponent(`${pathname}#community`);
  return (
    <p className="rounded-xl border border-dashed border-[#cbd9df] bg-[#f5fbfb] p-4 text-center text-sm font-semibold text-[#34445d]">
      {text}{" "}
      <Link className="font-extrabold text-[#123c8c] underline hover:text-[#079da7]" to={`/login/?redirect=${redirect}`}>Login</Link>
      {" or "}
      <Link className="font-extrabold text-[#123c8c] underline hover:text-[#079da7]" to={`/register/?redirect=${redirect}`}>create an account</Link>.
    </p>
  );
}

function CommentForm({ onSubmit, onCancel, placeholder = "Write a respectful comment…" }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    try { await onSubmit(body.trim()); setBody(""); onCancel?.(); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="mt-2 grid gap-2">
      <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} rows={3} placeholder={placeholder} className={field} />
      <div className="flex gap-2">
        <button disabled={busy || !body.trim()} className="rounded-lg bg-[#123c8c] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#079da7] disabled:opacity-50">Comment</button>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-lg px-3 py-2 text-sm font-bold text-[#52647a] hover:bg-[#eaf8f6]">Cancel</button>}
      </div>
    </form>
  );
}

function CommentNode({ node, depth, childrenOf, user, onReply, onVote, onReport }) {
  const [replying, setReplying] = useState(false);
  const kids = childrenOf(node.id);
  return (
    <div className={depth ? "mt-3 border-l-2 border-[#e2ebef] pl-3 sm:pl-4" : "mt-4"}>
      <Author item={node} />
      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#172a43]">{node.body}</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <VoteColumn horizontal score={node.score} myVote={node.my_vote} onVote={(v) => onVote(node, v)} />
        {user && depth < 4 && <button type="button" onClick={() => setReplying(!replying)} className="text-xs font-extrabold text-[#079da7]">Reply</button>}
        <button type="button" onClick={() => onReport("comment", node.id)} className="text-xs font-bold text-[#7b8da0] hover:text-[#c0392b]">Report</button>
      </div>
      {replying && <CommentForm placeholder="Write a reply…" onCancel={() => setReplying(false)} onSubmit={(body) => onReply(body, node.id)} />}
      {kids.map((child) => (
        <CommentNode key={child.id} node={child} depth={depth + 1} childrenOf={childrenOf} user={user} onReply={onReply} onVote={onVote} onReport={onReport} />
      ))}
    </div>
  );
}

function renderPostBody(body) {
  const parts = String(body || "").split(/(https?:\/\/[^\s<]+)/gi);
  return parts.map((part, index) => /^https?:\/\//i.test(part)
    ? <a key={`${index}-${part}`} href={part} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-[#123c8c] underline decoration-[#9bc9cc] underline-offset-2 hover:text-[#079da7">{part}</a>
    : part);
}

function PostCard({ post, user, open, onToggle, onVote, onDelete, onReport, onCountChange }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try { setComments(await getThread(post.id, user)); } finally { setLoading(false); }
  }, [post.id, user]);

  useEffect(() => { if (open) loadComments(); }, [open, loadComments]);

  const childrenOf = (id) => comments.filter((c) => String(c.parent_id || "") === String(id || ""));
  const roots = comments.filter((c) => !c.parent_id);

  const reply = async (body, parentId = null) => {
    await addComment(post.id, { body, parent_id: parentId }, user);
    await loadComments();
    onCountChange(post.id);
  };
  const voteComment = async (node, value) => {
    if (!user) return;
    const result = await castVote({ type: "comment", id: node.id, postId: post.id, value }, user);
    setComments((list) => list.map((c) => (c.id === node.id ? { ...c, ...result } : c)));
  };

  return (
    <article className="grid grid-cols-[44px_1fr] gap-3 rounded-2xl border border-[#e4edf0] bg-white p-4 shadow-sm max-sm:grid-cols-[40px_1fr] max-sm:p-3">
      <VoteColumn score={post.score} myVote={post.my_vote} onVote={(v) => onVote(post, v)} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {post.flair && <span className="rounded-full bg-[#eaf8f7] px-2.5 py-0.5 text-xs font-extrabold text-[#079da7]">{post.flair}</span>}
          <Author item={post} />
        </div>
        <h3 className="mt-1 text-left text-lg font-extrabold leading-snug text-[#172a43]">
          <button type="button" onClick={() => onToggle(post.id)} className="text-left hover:text-[#079da7]">{post.title}</button>
        </h3>
        {post.body && <p className={`mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#34445d] ${open ? "" : "line-clamp-3"}`}>{renderPostBody(post.body)}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onToggle(post.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold text-[#123c8c] hover:bg-[#eaf8f6]">
            <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 16 }} /> {post.comment_count} {post.comment_count === 1 ? "comment" : "comments"}
          </button>
          <button type="button" onClick={() => onReport("post", post.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#7b8da0] hover:text-[#c0392b]"><FlagOutlinedIcon sx={{ fontSize: 15 }} /> Report</button>
          {user && post.is_mine && (
            <button type="button" onClick={() => onDelete(post.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#7b8da0] hover:text-[#c0392b]"><DeleteOutlineRoundedIcon sx={{ fontSize: 15 }} /> Delete</button>
          )}
        </div>

        {open && (
          <div className="mt-3 border-t border-[#edf2f4] pt-3">
            {user ? <CommentForm onSubmit={(body) => reply(body, null)} /> : <LoginPrompt text="Log in to comment." />}
            {loading && <p className="mt-3 text-sm font-semibold text-[#52647a]">Loading comments…</p>}
            {!loading && !roots.length && <p className="mt-3 text-sm text-[#52647a]">No comments yet.</p>}
            {roots.map((node) => (
              <CommentNode key={node.id} node={node} depth={0} childrenOf={childrenOf} user={user} onReply={reply} onVote={voteComment} onReport={onReport} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default function CommunityBoard({ board }) {
  const config = BOARDS[board];
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("hot");
  const [flair, setFlair] = useState("");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const [composer, setComposer] = useState({ title: "", body: "", flair: config.flairs[0] });
  const [posting, setPosting] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setPosts(await listPosts({ board }, user)); }
    catch (err) { setError(err.message || "Unable to load discussions."); }
    finally { setLoading(false); }
  }, [board, user]);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((p) => (!flair || p.flair === flair) && (!q || `${p.title} ${p.body}`.toLowerCase().includes(q)));
    const sorters = {
      new: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      top: (a, b) => b.score - a.score,
      hot: (a, b) => hotRank(b) - hotRank(a),
    };
    return [...list].sort(sorters[sort]);
  }, [posts, flair, query, sort]);

  const submitPost = async (event) => {
    event.preventDefault();
    if (!composer.title.trim()) return;
    setPosting(true);
    try {
      const post = await createPost({ board, title: composer.title.trim(), body: composer.body.trim(), flair: composer.flair }, user);
      setPosts((list) => [post, ...list]);
      setComposer({ title: "", body: "", flair: config.flairs[0] });
      setSort("new");
    } catch (err) { setError(err.message); }
    finally { setPosting(false); }
  };

  const votePost = async (post, value) => {
    if (!user) { setNotice("Please log in to vote."); return; }
    const result = await castVote({ type: "post", id: post.id, value }, user);
    setPosts((list) => list.map((p) => (p.id === post.id ? { ...p, ...result } : p)));
  };
  const removePost = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    await deletePost(id, user);
    setPosts((list) => list.filter((p) => p.id !== id));
  };
  const report = async (type, id) => {
    const reason = window.prompt("Why are you reporting this? (e.g. medical misinformation, personal data, abuse)");
    if (!reason) return;
    await reportItem({ type, id, reason });
    setNotice("Thank you. Our editorial team will review this report.");
  };
  const bumpCount = (id) => setPosts((list) => list.map((p) => (p.id === id ? { ...p, comment_count: p.comment_count + 1 } : p)));

  return (
    <section id="community" className="scroll-mt-32">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">Community</p>
          <h2 className="text-left text-2xl font-extrabold text-[#123c8c] md:text-3xl">{config.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52647a]">{config.intro}</p>
        </div>
        {REDDIT_URL && (
          <a href={REDDIT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-[#123c8c] px-4 py-2.5 text-sm font-extrabold text-[#123c8c] transition hover:bg-[#123c8c] hover:text-white">
            Also join us on Reddit <OpenInNewRoundedIcon sx={{ fontSize: 17 }} />
          </a>
        )}
      </div>

      <p className="mb-5 rounded-lg border border-[#f1e4bd] bg-[#fff9e9] p-4 text-sm text-[#655b43]">
        Community posts are personal views and are <b>not medical advice</b>. Do not share personal medical records, phone numbers or other identifying details. In an emergency, contact your local emergency services.
      </p>
      {isDemoMode() && (
        <p className="mb-5 rounded-lg border border-[#cfe3f5] bg-[#eef6fd] p-3 text-xs font-semibold text-[#234b7a]">Demo mode: the community server is not connected, so posts are saved only in this browser.</p>
      )}

      {user ? (
        <form onSubmit={submitPost} className="mb-6 grid gap-3 rounded-2xl border border-[#e2ebef] bg-white p-4 shadow-[0_8px_25px_rgba(18,60,140,0.05)]">
          <div className="grid grid-cols-[1fr_200px] gap-3 max-sm:grid-cols-1">
            <input value={composer.title} onChange={(e) => setComposer({ ...composer, title: e.target.value })} maxLength={150} placeholder="Start a discussion – title" aria-label="Post title" className={field} />
            <select value={composer.flair} onChange={(e) => setComposer({ ...composer, flair: e.target.value })} aria-label="Post flair" className={field}>
              {config.flairs.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <textarea value={composer.body} onChange={(e) => setComposer({ ...composer, body: e.target.value })} maxLength={3000} rows={4} placeholder="Add details or paste a useful resource link (optional)" aria-label="Post details" className={field} />
          <div className="flex justify-end">
            <button disabled={posting || !composer.title.trim()} className="rounded-xl bg-[#123c8c] px-8 py-3 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#079da7] disabled:opacity-50">Post</button>
          </div>
        </form>
      ) : (
        <div className="mb-6"><LoginPrompt text="Want to start a discussion or vote?" /></div>
      )}

      <div className="mb-5 grid grid-cols-[auto_1fr_220px] items-center gap-3 max-lg:grid-cols-1">
        <div className="flex gap-2" role="tablist" aria-label="Sort discussions">
          {[["hot", "Hot"], ["new", "New"], ["top", "Top"]].map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={sort === value} onClick={() => setSort(value)} className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${sort === value ? "bg-[#123c8c] text-white" : "bg-[#f5fbfb] text-[#24546a] hover:bg-[#eaf8f6]"}`}>{label}</button>
          ))}
        </div>
        <label className="relative flex items-center">
          <SearchRoundedIcon className="pointer-events-none absolute left-3 text-[#079da7]" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search discussions…" aria-label="Search discussions" className={`${field} pl-11`} />
        </label>
        <select value={flair} onChange={(e) => setFlair(e.target.value)} aria-label="Filter by flair" className={field}>
          <option value="">All flairs</option>
          {config.flairs.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      {notice && <p role="status" className="mb-4 text-center text-sm font-bold text-[#123c8c]">{notice}</p>}

      {loading ? (
        <p className="py-8 text-center text-sm font-semibold text-[#52647a]">Loading discussions…</p>
      ) : error ? (
        <p className="py-8 text-center text-sm font-semibold text-[#c0392b]">{error}</p>
      ) : visible.length ? (
        <div className="grid gap-4">
          {visible.map((post) => (
            <PostCard key={post.id} post={post} user={user} open={openId === post.id} onToggle={(id) => setOpenId(openId === id ? null : id)} onVote={votePost} onDelete={removePost} onReport={report} onCountChange={bumpCount} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#cbd9df] p-10 text-center text-[#34445d]">
          <h3>No discussions yet</h3>
          <p>Be the first to start a conversation.</p>
        </div>
      )}
    </section>
  );
}
