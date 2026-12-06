"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import DOMPurify from "dompurify";
import {
  ArrowLeft,
  Bold,
  Check,
  Eraser,
  ExternalLink,
  Eye,
  Heading2,
  Heading3,
  ImageOff,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Pencil,
  Pilcrow,
  Quote,
  Redo2,
  RotateCcw,
  Save,
  Strikethrough,
  Tag,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { Card, CardHeader, ErrorNotice, Spinner, cx } from "./ui";
import { MAX_TAGS, cleanTag, foldText, normalizeTags } from "@/lib/tags";
import { prettyTitle } from "@/lib/typography";
import "@/components/ArticleTemplate/article.css";

/* ─── helpers ──────────────────────────────────────────────── */

const PREVIEW_LIMIT = 200;
const AUTOSAVE_MS = 1500;
const WORDS_PER_MINUTE = 200;

const PASTE_CONFIG = {
  ALLOWED_TAGS: [
    "p", "br", "h1", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "strike",
    "ul", "ol", "li", "blockquote", "a", "img",
  ],
  ALLOWED_ATTR: ["href", "src", "alt"],
  ALLOW_DATA_ATTR: false,
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const textOf = (html) =>
  new DOMParser().parseFromString(html || "", "text/html").body.textContent || "";

function normalizeUrl(value, { allowMail = false } = {}) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (/^(https?:\/\/)/i.test(raw)) return raw;
  if (allowMail && /^(mailto:|tel:)/i.test(raw)) return raw;
  if (/^\/(?!\/)/.test(raw)) return raw;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(raw)) return `https://${raw}`;
  return null;
}

// What gets stored: no leftover <span>/style wrappers from the browser's editing
// commands, and no empty blocks at the end.
function tidyHtml(html) {
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  doc.body.querySelectorAll("span").forEach((span) => span.replaceWith(...span.childNodes));
  doc.body.querySelectorAll("[style]").forEach((node) => node.removeAttribute("style"));
  let last = doc.body.lastElementChild;
  while (last && /^(P|H[1-6]|DIV)$/.test(last.tagName) && !last.textContent.trim() && !last.querySelector("img")) {
    last.remove();
    last = doc.body.lastElementChild;
  }
  return doc.body.innerHTML;
}

const draftKey = (id) => `4impact-article-draft:${id || "new"}`;

/* ─── small UI pieces ──────────────────────────────────────── */

function ToolButton({ label, onClick, active, disabled, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // mouse-down (not click) keeps the text selection inside the editor
      onMouseDown={(event) => {
        event.preventDefault();
        if (!disabled) onClick();
      }}
      className={cx(
        "p-2 rounded-md transition-colors disabled:opacity-30",
        active
          ? "bg-[#1A9EDB] text-white"
          : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white"
      )}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="w-px h-5 mx-1 bg-slate-200 dark:bg-white/15" aria-hidden="true" />;

const inputClass =
  "w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-[#0B1424] text-slate-800 dark:text-slate-100 " +
  "border border-slate-200 dark:border-white/10 placeholder-slate-300 dark:placeholder-slate-500 " +
  "focus:outline-none focus:ring-2 focus:ring-[#1A9EDB]/30 focus:border-[#1A9EDB]";

function Label({ children, hint }) {
  return (
    <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
      {children}
      {hint && <span className="normal-case tracking-normal italic font-normal">{hint}</span>}
    </span>
  );
}

function Thumb({ src, className }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <div className={cx("flex items-center justify-center bg-slate-100 dark:bg-white/5 text-slate-300 dark:text-slate-600", className)}>
        <ImageOff className="h-5 w-5" />
      </div>
    );
  }
  // External image URLs: a plain <img> is intentional.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" onError={() => setFailed(true)} className={cx("object-cover", className)} />;
}

function ImageField({ label, value, onChange, hint }) {
  return (
    <div>
      <Label hint={hint}>{label}</Label>
      <div className="flex gap-3 items-start">
        <Thumb src={value} className="w-20 h-14 rounded-md border border-slate-200 dark:border-white/10 flex-shrink-0" />
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://…"
          className={inputClass}
        />
      </div>
    </div>
  );
}

function TagInput({ tags, onChange, suggestions }) {
  const [draft, setDraft] = useState("");

  const add = (raw) => {
    const next = normalizeTags([...tags, ...String(raw).split(",")]);
    if (next.length !== tags.length) onChange(next);
    setDraft("");
  };
  const remove = (tag) => onChange(tags.filter((t) => t !== tag));

  const available = useMemo(() => {
    const taken = new Set(tags.map(foldText));
    const needle = foldText(draft);
    return suggestions
      .filter((s) => !taken.has(foldText(s)) && (!needle || foldText(s).includes(needle)))
      .slice(0, 8);
  }, [tags, suggestions, draft]);

  const full = tags.length >= MAX_TAGS;

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-md bg-[#E8F4FC] dark:bg-[#1A9EDB]/20 text-[#126E9C] dark:text-[#7CCBF2] text-xs font-semibold"
          >
            {tag}
            <button
              type="button"
              onClick={() => remove(tag)}
              aria-label={`Remove tag ${tag}`}
              className="p-0.5 rounded hover:bg-black/10"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <input
        value={draft}
        disabled={full}
        maxLength={40}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (draft.trim()) add(draft);
          } else if (e.key === "Backspace" && !draft && tags.length) {
            remove(tags[tags.length - 1]);
          }
        }}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={full ? `Maximum ${MAX_TAGS} tags` : "Type a tag, press Enter"}
        className={inputClass}
      />
      {available.length > 0 && !full && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {available.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="px-2 py-0.5 rounded-md border border-dashed border-slate-300 dark:border-white/20 text-xs text-slate-500 dark:text-slate-300 hover:border-[#1A9EDB] hover:text-[#1A9EDB]"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Popover({ title, onClose, children }) {
  return (
    <div
      role="dialog"
      aria-label={title}
      className="absolute left-3 right-3 sm:right-auto sm:w-96 top-full mt-2 z-30 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C2E] shadow-xl p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-100">{title}</p>
        <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </div>
  );
}

/* ─── the editor ───────────────────────────────────────────── */

const EMPTY = {
  title: "",
  previewText: "",
  author: "",
  heroImage: "",
  thumbnail: "",
  imageUrl: "",
  tags: [],
};

export default function ArticleEditor({ articleId = null }) {
  const [currentId, setCurrentId] = useState(articleId);
  const [loading, setLoading] = useState(Boolean(articleId));
  const [loadError, setLoadError] = useState(null);
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [mode, setMode] = useState("write"); // "write" | "preview"
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState({ words: 0 });
  const [active, setActive] = useState({});
  const [panel, setPanel] = useState(null); // "link" | "image" | null
  const [linkForm, setLinkForm] = useState({ url: "", inLink: false });
  const [imageForm, setImageForm] = useState({ url: "", alt: "" });
  const [draftOffer, setDraftOffer] = useState(null);
  const [existing, setExisting] = useState({ tags: [], author: "" });
  const [previewHtml, setPreviewHtml] = useState("");

  const editorRef = useRef(null);
  const titleRef = useRef(null);
  const initialHtml = useRef("");
  const savedRange = useRef(null);
  const timers = useRef({});
  const latest = useRef({});

  const isEditing = Boolean(currentId);
  latest.current = { fields, currentId };

  /* ── loading ── */

  useEffect(() => {
    let cancelled = false;

    // Tag suggestions + a default author come from the existing articles.
    fetch("/api/articles")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (cancelled || !Array.isArray(list)) return;
        const counts = new Map();
        for (const a of list) for (const t of a.tags || []) counts.set(t, (counts.get(t) || 0) + 1);
        const tags = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
        setExisting({ tags, author: list[0]?.author || "" });
        if (!articleId) setFields((f) => (f.author ? f : { ...f, author: list[0]?.author || "" }));
      })
      .catch(() => {});

    if (!articleId) {
      offerDraft(null);
      return () => {
        cancelled = true;
      };
    }

    fetch(`/api/articles?id=${encodeURIComponent(articleId)}`, { cache: "no-store" })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error || `Request failed (${r.status})`);
        return body;
      })
      .then((article) => {
        if (cancelled) return;
        initialHtml.current = article.content || "";
        setFields({
          title: article.title || "",
          previewText: article.previewText || "",
          author: article.author || "",
          heroImage: article.heroImage || "",
          thumbnail: article.thumbnail || "",
          imageUrl: article.imageUrl || "",
          tags: Array.isArray(article.tags) ? article.tags : [],
        });
        setLoading(false);
        offerDraft(article);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error.message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  function offerDraft(article) {
    try {
      const raw = localStorage.getItem(draftKey(articleId));
      if (!raw) return;
      const draft = JSON.parse(raw);
      const sameAsSaved =
        article &&
        draft.fields?.title === article.title &&
        draft.content === (article.content || "") &&
        draft.fields?.previewText === (article.previewText || "");
      const empty = !draft.fields?.title && !textOf(draft.content).trim();
      if (sameAsSaved || empty) localStorage.removeItem(draftKey(articleId));
      else setDraftOffer(draft);
    } catch {}
  }

  // Put the saved HTML into the writing surface once, then never re-render it
  // from React (that is what keeps typing smooth).
  useEffect(() => {
    if (loading || !editorRef.current || mode !== "write") return;
    if (editorRef.current.dataset.ready) return;
    editorRef.current.innerHTML = initialHtml.current || "<p><br></p>";
    editorRef.current.dataset.ready = "1";
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
      document.execCommand("styleWithCSS", false, false); // <b>, not <span style="font-weight">
    } catch {}
    updateStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, mode]);

  /* ── content helpers ── */

  const getContent = () => editorRef.current?.innerHTML ?? initialHtml.current;

  function updateStats() {
    const text = textOf(getContent());
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setStats({ words });
  }

  const writeDraft = useCallback(() => {
    try {
      const { fields: f, currentId: id } = latest.current;
      localStorage.setItem(
        draftKey(id),
        JSON.stringify({ fields: f, content: editorRef.current?.innerHTML ?? initialHtml.current, at: Date.now() })
      );
    } catch {}
  }, []);

  const markDirty = useCallback(() => {
    setDirty(true);
    clearTimeout(timers.current.draft);
    timers.current.draft = setTimeout(writeDraft, AUTOSAVE_MS);
  }, [writeDraft]);

  const onEditorInput = () => {
    markDirty();
    setErrors((e) => (e.content ? { ...e, content: null } : e));
    clearTimeout(timers.current.stats);
    timers.current.stats = setTimeout(updateStats, 400);
  };

  const setField = (name, value) => {
    setFields((f) => ({ ...f, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: null } : e));
    markDirty();
  };

  /* ── formatting ── */

  const exec = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    onEditorInput();
    refreshActive();
  };

  const block = (tag) => {
    const current = String(document.queryCommandValue("formatBlock") || "").toLowerCase();
    exec("formatBlock", current === tag ? "p" : tag);
  };

  const refreshActive = useCallback(() => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel?.rangeCount || !el.contains(sel.anchorNode)) return;
    const q = (c) => {
      try {
        return document.queryCommandState(c);
      } catch {
        return false;
      }
    };
    const blockName = String(document.queryCommandValue("formatBlock") || "").toLowerCase();
    setActive({
      bold: q("bold"),
      italic: q("italic"),
      underline: q("underline"),
      strike: q("strikeThrough"),
      ul: q("insertUnorderedList"),
      ol: q("insertOrderedList"),
      h2: blockName === "h2",
      h3: blockName === "h3",
      quote: blockName === "blockquote",
    });
  }, []);

  useEffect(() => {
    let frame = 0;
    const onSelection = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refreshActive);
    };
    document.addEventListener("selectionchange", onSelection);
    return () => {
      document.removeEventListener("selectionchange", onSelection);
      cancelAnimationFrame(frame);
    };
  }, [refreshActive]);

  const rememberSelection = () => {
    const sel = window.getSelection();
    const el = editorRef.current;
    savedRange.current = sel?.rangeCount && el?.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
  };

  const restoreSelection = () => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const openLink = () => {
    rememberSelection();
    const sel = window.getSelection();
    const anchor = sel?.anchorNode?.parentElement?.closest?.("a");
    setLinkForm({ url: anchor?.getAttribute("href") || "", inLink: Boolean(anchor) });
    setPanel("link");
  };

  const applyLink = (event) => {
    event.preventDefault();
    const url = normalizeUrl(linkForm.url, { allowMail: true });
    if (!url) {
      flash("error", "Enter a full link, for example https://example.com");
      return;
    }
    restoreSelection();
    const sel = window.getSelection();
    if (sel.isCollapsed) {
      document.execCommand("insertHTML", false, `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`);
    } else {
      document.execCommand("createLink", false, url);
    }
    editorRef.current.querySelectorAll("a[href]").forEach((a) => {
      if (/^https?:/i.test(a.getAttribute("href"))) {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
      }
    });
    setPanel(null);
    onEditorInput();
  };

  const removeLink = () => {
    restoreSelection();
    document.execCommand("unlink");
    setPanel(null);
    onEditorInput();
  };

  const openImage = () => {
    rememberSelection();
    setImageForm({ url: "", alt: "" });
    setPanel("image");
  };

  const applyImage = (event) => {
    event.preventDefault();
    const url = normalizeUrl(imageForm.url);
    if (!url) {
      flash("error", "Enter the image link, for example https://example.com/photo.jpg");
      return;
    }
    restoreSelection();
    document.execCommand("insertHTML", false, `<img src="${escapeHtml(url)}" alt="${escapeHtml(imageForm.alt.trim())}">`);
    setPanel(null);
    onEditorInput();
  };

  // Paste: keep structure (headings, lists, links, bold…) and drop everything
  // else, so text copied from Word or ChatGPT does not bring its junk along.
  const onPaste = (event) => {
    const clip = event.clipboardData;
    if (!clip) return;
    event.preventDefault();
    const html = clip.getData("text/html");
    if (html) {
      const clean = DOMPurify.sanitize(html, PASTE_CONFIG);
      const doc = new DOMParser().parseFromString(clean, "text/html");
      doc.body.querySelectorAll("p, h1, h2, h3, h4, li").forEach((n) => {
        if (!n.textContent.trim() && !n.querySelector("img")) n.remove();
      });
      document.execCommand("insertHTML", false, doc.body.innerHTML);
    } else {
      const text = clip.getData("text/plain");
      const parts = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      document.execCommand(
        "insertHTML",
        false,
        parts.map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("")
      );
    }
    onEditorInput();
  };

  /* ── saving ── */

  const flash = (type, text) => {
    setToast({ type, text });
    clearTimeout(timers.current.toast);
    timers.current.toast = setTimeout(() => setToast(null), 4500);
  };

  const validate = () => {
    const next = {};
    if (!fields.title.trim()) next.title = "Add a title";
    if (!fields.previewText.trim()) next.previewText = "Add a short summary for the blog list";
    if (!fields.author.trim()) next.author = "Add the author name";
    if (!textOf(getContent()).trim() && !editorRef.current?.querySelector("img")) next.content = "The article is empty";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = useCallback(async () => {
    if (saving) return;
    if (mode === "preview") setMode("write");
    if (!validate()) {
      flash("error", "Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    try {
      const { fields: f, currentId: id } = latest.current;
      const payload = { ...f, tags: normalizeTags(f.tags), content: tidyHtml(getContent()), ...(id ? { id } : {}) };
      const response = await fetch("/api/articles", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save the article");

      localStorage.removeItem(draftKey(id));
      clearTimeout(timers.current.draft);
      if (!id) {
        setCurrentId(data.id);
        window.history.replaceState(null, "", `/admin/articles/${data.id}`);
      }
      setFields((current) => ({ ...current, tags: data.tags || current.tags }));
      setDirty(false);
      setSavedAt(new Date());
      flash("ok", id ? "Changes saved." : "Article published.");
    } catch (error) {
      flash("error", error.message);
    } finally {
      setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving, mode, fields]);

  // Ctrl/Cmd+S saves, Ctrl/Cmd+K opens the link box.
  useEffect(() => {
    const onKey = (event) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        save();
      } else if (event.key.toLowerCase() === "k" && document.activeElement === editorRef.current) {
        event.preventDefault();
        openLink();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  const restoreDraft = () => {
    if (!draftOffer) return;
    initialHtml.current = draftOffer.content || "";
    if (editorRef.current) editorRef.current.innerHTML = initialHtml.current || "<p><br></p>";
    setFields({ ...EMPTY, ...draftOffer.fields });
    setDraftOffer(null);
    setDirty(true);
    updateStats();
  };
  const discardDraft = () => {
    try {
      localStorage.removeItem(draftKey(articleId));
    } catch {}
    setDraftOffer(null);
  };

  const confirmLeave = (event) => {
    if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) event.preventDefault();
  };

  const switchMode = (next) => {
    if (next === "preview") {
      const tidy = tidyHtml(getContent());
      setPreviewHtml(DOMPurify.sanitize(tidy));
      initialHtml.current = tidy; // survives the editor being unmounted
      if (editorRef.current) delete editorRef.current.dataset.ready;
    }
    setMode(next);
  };

  /* ── render ── */

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="max-w-xl space-y-4">
        <ErrorNotice message={loadError} />
        <Link href="/admin/articles" className="inline-flex items-center gap-2 text-sm text-[#1A9EDB] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to articles
        </Link>
      </div>
    );
  }

  const minutes = Math.max(1, Math.ceil(stats.words / WORDS_PER_MINUTE));
  const status = saving
    ? "Saving…"
    : dirty
    ? "Unsaved changes"
    : savedAt
    ? `Saved ${savedAt.toLocaleTimeString("el-GR", { hour: "2-digit", minute: "2-digit" })}`
    : isEditing
    ? "All changes saved"
    : "New article";

  return (
    <div className="max-w-[1250px] mx-auto">
      {toast && (
        <div
          role="status"
          className={cx(
            "fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-sm font-medium border",
            toast.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          )}
        >
          {toast.type === "ok" ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
          {toast.text}
        </div>
      )}

      {/* Sticky bar: actions + formatting toolbar */}
      <div className="sticky top-[57px] z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 pt-3 pb-3 bg-[#F7F8FA]/90 dark:bg-[#0B1424]/90 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/articles"
            onClick={confirmLeave}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Articles
          </Link>

          <span className="text-xs text-slate-400 tabular-nums" aria-live="polite">
            <span className={cx("inline-block w-2 h-2 rounded-full mr-1.5", dirty ? "bg-amber-400" : "bg-emerald-400")} />
            {status} · {stats.words} words · {minutes} min read
          </span>

          <div className="ml-auto flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-white/10 p-0.5 bg-white dark:bg-[#111C2E]">
              {[
                ["write", "Write", Pencil],
                ["preview", "Preview", Eye],
              ].map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  onClick={() => switchMode(key)}
                  className={cx(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors",
                    mode === key ? "bg-[#1A9EDB] text-white" : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            {isEditing && (
              <a
                href={`/articles/${currentId}`}
                target="_blank"
                rel="noreferrer"
                title="View on the website"
                aria-label="View on the website"
                className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:bg-white dark:hover:bg-white/5"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A9EDB] text-white text-sm font-semibold hover:bg-[#1589c4] disabled:opacity-60 transition-colors shadow-sm"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isEditing ? "Save changes" : "Publish"}
            </button>
          </div>
        </div>

        {mode === "write" && (
          <div className="relative mt-3">
            <div
              role="toolbar"
              aria-label="Formatting"
              className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C2E] shadow-sm"
            >
              <ToolButton label="Bold (Ctrl+B)" active={active.bold} onClick={() => exec("bold")}><Bold className="h-4 w-4" /></ToolButton>
              <ToolButton label="Italic (Ctrl+I)" active={active.italic} onClick={() => exec("italic")}><Italic className="h-4 w-4" /></ToolButton>
              <ToolButton label="Underline (Ctrl+U)" active={active.underline} onClick={() => exec("underline")}><Underline className="h-4 w-4" /></ToolButton>
              <ToolButton label="Strikethrough" active={active.strike} onClick={() => exec("strikeThrough")}><Strikethrough className="h-4 w-4" /></ToolButton>
              <Divider />
              <ToolButton label="Heading" active={active.h2} onClick={() => block("h2")}><Heading2 className="h-4 w-4" /></ToolButton>
              <ToolButton label="Subheading" active={active.h3} onClick={() => block("h3")}><Heading3 className="h-4 w-4" /></ToolButton>
              <ToolButton label="Normal paragraph" onClick={() => exec("formatBlock", "p")}><Pilcrow className="h-4 w-4" /></ToolButton>
              <ToolButton label="Quote" active={active.quote} onClick={() => block("blockquote")}><Quote className="h-4 w-4" /></ToolButton>
              <Divider />
              <ToolButton label="Bulleted list" active={active.ul} onClick={() => exec("insertUnorderedList")}><List className="h-4 w-4" /></ToolButton>
              <ToolButton label="Numbered list" active={active.ol} onClick={() => exec("insertOrderedList")}><ListOrdered className="h-4 w-4" /></ToolButton>
              <Divider />
              <ToolButton label="Link (Ctrl+K)" onClick={openLink}><Link2 className="h-4 w-4" /></ToolButton>
              <ToolButton label="Insert image" onClick={openImage}><ImagePlus className="h-4 w-4" /></ToolButton>
              <Divider />
              <ToolButton label="Clear formatting" onClick={() => { exec("removeFormat"); exec("formatBlock", "p"); }}><Eraser className="h-4 w-4" /></ToolButton>
              <ToolButton label="Undo (Ctrl+Z)" onClick={() => exec("undo")}><Undo2 className="h-4 w-4" /></ToolButton>
              <ToolButton label="Redo (Ctrl+Y)" onClick={() => exec("redo")}><Redo2 className="h-4 w-4" /></ToolButton>
            </div>

            {panel === "link" && (
              <Popover title="Link" onClose={() => setPanel(null)}>
                <form onSubmit={applyLink} className="space-y-3">
                  <input
                    autoFocus
                    value={linkForm.url}
                    onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                  <div className="flex items-center gap-2">
                    <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#1A9EDB] text-white text-xs font-semibold hover:bg-[#1589c4]">
                      Apply link
                    </button>
                    {linkForm.inLink && (
                      <button type="button" onClick={removeLink} className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10">
                        Remove link
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">Select some text first to turn it into a link.</p>
                </form>
              </Popover>
            )}

            {panel === "image" && (
              <Popover title="Insert image" onClose={() => setPanel(null)}>
                <form onSubmit={applyImage} className="space-y-3">
                  <input
                    autoFocus
                    value={imageForm.url}
                    onChange={(e) => setImageForm({ ...imageForm, url: e.target.value })}
                    placeholder="https://example.com/photo.jpg"
                    className={inputClass}
                  />
                  <input
                    value={imageForm.alt}
                    onChange={(e) => setImageForm({ ...imageForm, alt: e.target.value })}
                    placeholder="Describe the image (helps accessibility and search)"
                    className={inputClass}
                  />
                  {imageForm.url && <Thumb src={normalizeUrl(imageForm.url) || ""} className="h-24 w-full rounded-md border border-slate-200 dark:border-white/10" />}
                  <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#1A9EDB] text-white text-xs font-semibold hover:bg-[#1589c4]">
                    Insert image
                  </button>
                </form>
              </Popover>
            )}
          </div>
        )}
      </div>

      {draftOffer && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
          <RotateCcw className="h-4 w-4 flex-shrink-0" />
          <p className="flex-1 min-w-[12rem]">
            An unsaved draft from {new Date(draftOffer.at).toLocaleString("el-GR")} was found on this device.
          </p>
          <button onClick={restoreDraft} className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600">
            Restore draft
          </button>
          <button onClick={discardDraft} className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/40 text-xs font-semibold">
            Discard
          </button>
        </div>
      )}

      <div className="mt-5 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* ── main column ── */}
        {mode === "write" ? (
          <section className="bg-white text-ink border border-slate-200 dark:border-white/10 rounded-xl shadow-sm px-6 sm:px-10 py-8">
            <textarea
              ref={titleRef}
              value={fields.title}
              rows={1}
              placeholder="Article title"
              aria-label="Title"
              onChange={(e) => {
                setField("title", e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              className={cx(
                "w-full resize-none overflow-hidden bg-transparent text-3xl sm:text-4xl font-black tracking-tight leading-[1.1] placeholder-slate-300 focus:outline-none",
                errors.title && "placeholder-red-300"
              )}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}

            <div className="mt-4 border-l-4 border-[#37C1DE] pl-4">
              <textarea
                value={fields.previewText}
                rows={2}
                maxLength={PREVIEW_LIMIT}
                placeholder="A short summary shown on the blog list…"
                aria-label="Summary"
                onChange={(e) => setField("previewText", e.target.value)}
                className="w-full resize-none bg-transparent text-lg text-slate-500 leading-snug placeholder-slate-300 focus:outline-none"
              />
              <div className="flex justify-between text-xs">
                <span className="text-red-500">{errors.previewText}</span>
                <span className="text-slate-300 tabular-nums">{fields.previewText.length}/{PREVIEW_LIMIT}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                spellCheck
                role="textbox"
                aria-multiline="true"
                aria-label="Article content"
                data-placeholder="Start writing…"
                onInput={onEditorInput}
                onPaste={onPaste}
                onBlur={() => setActive({})}
                className="article-body editor-surface prose prose-lg max-w-none min-h-[420px] text-ink/85 prose-headings:text-ink prose-headings:font-black prose-headings:tracking-tight prose-a:text-brand-deep prose-strong:text-ink focus:outline-none"
              />
              {errors.content && <p className="text-xs text-red-500 mt-2">{errors.content}</p>}
            </div>
          </section>
        ) : (
          <section className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-sm bg-paper text-ink">
            <header className="relative bg-ink text-white overflow-hidden isolate px-6 sm:px-10 py-12">
              {fields.heroImage && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fields.heroImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
                </>
              )}
              <div className="relative">
                <div className="w-16 h-1.5 bg-brand mb-6" />
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.1]">
                  {prettyTitle(fields.title) || "Untitled"}
                </h1>
                {fields.tags.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {fields.tags.map((t) => (
                      <li key={t} className="border border-white/40 px-3 py-1 text-sm font-bold">{t}</li>
                    ))}
                  </ul>
                )}
                <p className="mt-5 text-white/80">
                  <span className="font-bold text-white">{fields.author || "Author"}</span>
                  <span className="text-brand"> • </span>
                  {new Date().toLocaleDateString("el-GR", { year: "numeric", month: "long", day: "numeric" })}
                </p>
              </div>
            </header>
            <div className="px-6 sm:px-10 py-10">
              <div
                className="article-body prose prose-lg max-w-none text-ink/85 prose-headings:text-ink prose-headings:font-black prose-headings:tracking-tight prose-h2:text-3xl prose-h3:text-2xl prose-a:text-brand-deep prose-strong:text-ink"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>
          </section>
        )}

        {/* ── sidebar ── */}
        <aside className="space-y-4 lg:sticky lg:top-[170px]">
          <Card>
            <CardHeader title="Details" />
            <div className="p-5 space-y-4">
              <label className="block">
                <Label>Author</Label>
                <input
                  value={fields.author}
                  onChange={(e) => setField("author", e.target.value)}
                  placeholder="Author name"
                  className={cx(inputClass, errors.author && "!border-red-400")}
                />
                {errors.author && <p className="text-xs text-red-500 mt-1">{errors.author}</p>}
              </label>
              <div>
                <Label hint={`${fields.tags.length}/${MAX_TAGS}`}>
                  <span className="inline-flex items-center gap-1.5"><Tag className="h-3 w-3" /> Tags</span>
                </Label>
                <TagInput tags={fields.tags} onChange={(tags) => setField("tags", tags)} suggestions={existing.tags} />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Images" subtitle="Paste an image link" />
            <div className="p-5 space-y-4">
              <ImageField label="Hero image" hint="top of the article" value={fields.heroImage} onChange={(v) => setField("heroImage", v)} />
              <ImageField label="Thumbnail" hint="blog list card" value={fields.thumbnail} onChange={(v) => setField("thumbnail", v)} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Blog card preview" />
            <div className="p-5">
              <div className="bg-white text-ink border border-slate-200 overflow-hidden">
                <div className="relative aspect-[16/10] bg-ink overflow-hidden">
                  {fields.thumbnail ? (
                    <Thumb src={fields.thumbnail} className="absolute inset-0 w-full h-full" />
                  ) : (
                    <>
                      <div className="absolute top-[14%] right-[14%] w-[44%] aspect-square bg-brand" />
                      <div className="absolute top-[34%] right-[34%] w-[44%] aspect-square bg-brand-deep mix-blend-multiply" />
                    </>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-deep mb-2">
                    {new Date().toLocaleDateString("el-GR", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                  <p className="font-black leading-tight text-lg line-clamp-3">{prettyTitle(fields.title) || "Article title"}</p>
                  <p className="text-xs text-ink/60 mt-2 line-clamp-3">{fields.previewText || "Summary…"}</p>
                  {fields.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {fields.tags.slice(0, 4).map((t) => (
                        <span key={t} className="border border-ink/20 px-2 py-0.5 text-[10px] font-bold text-ink/70">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
