"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { Card, CardHeader, EmptyNote, ErrorNotice, Spinner, cx } from "./ui";

const API = "/api/admin/partners";
const EMPTY_FORM = { name: "", logoUrl: "", websiteUrl: "" };

const inputClass =
  "w-full px-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#0B1424] text-slate-800 dark:text-slate-100 " +
  "border border-slate-200 dark:border-white/10 placeholder-slate-300 dark:placeholder-slate-500 " +
  "focus:outline-none focus:ring-2 focus:ring-[#1A9EDB]/30 focus:border-[#1A9EDB]";

function Field({ label, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
        {hint && <span className="normal-case tracking-normal italic font-normal">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Logo({ src, name, className }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className={cx("flex items-center justify-center text-slate-300 dark:text-slate-600", className)}>
        <ImageOff className="h-5 w-5" />
      </div>
    );
  }
  // External logos: a plain <img> is intentional.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={name} className={cx("object-contain", className)} onError={() => setFailed(true)} />;
}

export default function PartnersManager() {
  const { data, error: loadError, loading, reload } = useAdminFetch(API);
  const [partners, setPartners] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  useEffect(() => {
    if (data?.partners) setPartners(data.partners);
  }, [data]);

  const flash = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  async function request(method, { url = API, body } = {}) {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
    return result;
  }

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (editingId) {
        const { partner } = await request("PUT", { body: { id: editingId, ...form } });
        setPartners((list) => list.map((p) => (p.id === partner.id ? partner : p)));
        flash("ok", "Partner updated.");
      } else {
        const { partner } = await request("POST", { body: form });
        setPartners((list) => [...list, partner]);
        flash("ok", "Partner added.");
      }
      resetForm();
    } catch (error) {
      flash("error", error.message);
    } finally {
      setBusy(false);
    }
  };

  const edit = (partner) => {
    setEditingId(partner.id);
    setForm({ name: partner.name, logoUrl: partner.logoUrl, websiteUrl: partner.websiteUrl || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const move = async (partner, direction) => {
    setBusy(true);
    try {
      const result = await request("PATCH", { body: { id: partner.id, direction } });
      setPartners(result.partners);
    } catch (error) {
      flash("error", error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (partner) => {
    setBusy(true);
    try {
      await request("DELETE", { url: `${API}?id=${encodeURIComponent(partner.id)}` });
      setPartners((list) => list.filter((p) => p.id !== partner.id));
      if (editingId === partner.id) resetForm();
      flash("ok", "Partner removed.");
    } catch (error) {
      flash("error", error.message);
    } finally {
      setBusy(false);
      setConfirmId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }
  if (loadError) return <ErrorNotice message={loadError} onRetry={reload} />;

  return (
    <div className="space-y-6 max-w-5xl">
      {message && (
        <div
          role="status"
          className={cx(
            "rounded-xl border px-4 py-3 text-sm",
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
          )}
        >
          {message.text}
        </div>
      )}

      <Card>
        <CardHeader
          title={editingId ? "Edit partner" : "Add a partner"}
          subtitle="Paste the logo's image link. Changes appear on the website straight away."
          action={
            editingId && (
              <button
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )
          }
        />
        <form onSubmit={submit} className="p-5 grid gap-5 md:grid-cols-[1fr_160px]">
          <div className="space-y-4">
            <Field label="Name">
              <input
                className={inputClass}
                value={form.name}
                maxLength={120}
                required
                placeholder="e.g. Παιδικά Χωριά SOS"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <Field label="Logo image link" hint="https://… (or /images/… for a file on this site)">
              <input
                className={inputClass}
                value={form.logoUrl}
                required
                placeholder="https://example.com/logo.png"
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              />
            </Field>
            <Field label="Website" hint="optional, opens when the logo is clicked">
              <input
                className={inputClass}
                value={form.websiteUrl}
                placeholder="https://example.com"
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              />
            </Field>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1A9EDB] text-white text-sm font-semibold hover:bg-[#1688BD] disabled:opacity-60 transition-colors"
            >
              {editingId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? "Save changes" : "Add partner"}
            </button>
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1.5">Preview</span>
            <div className="h-28 rounded-lg border border-slate-200 dark:border-white/10 bg-white flex items-center justify-center p-3">
              <Logo src={form.logoUrl} name={form.name} className="max-h-full max-w-full" />
            </div>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader
          title={`Partners (${partners.length})`}
          subtitle="Shown in this order. Use the arrows to reorder."
        />
        {partners.length === 0 ? (
          <EmptyNote>No partners yet. The Συνεργασίες section stays hidden on the website until you add one.</EmptyNote>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-white/10">
            {partners.map((partner, index) => (
              <li key={partner.id} className="flex items-center gap-4 px-5 py-3">
                <div className="w-24 h-14 flex-shrink-0 rounded-md border border-slate-200 dark:border-white/10 bg-white flex items-center justify-center p-1.5">
                  <Logo src={partner.logoUrl} name={partner.name} className="max-h-full max-w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{partner.name}</p>
                  {partner.websiteUrl ? (
                    <a
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#1A9EDB] hover:underline max-w-full"
                    >
                      <span className="truncate">{partner.websiteUrl}</span>
                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    </a>
                  ) : (
                    <p className="text-xs text-slate-400">No website link</p>
                  )}
                </div>

                {confirmId === partner.id ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-300">Remove?</span>
                    <button
                      onClick={() => remove(partner)}
                      disabled={busy}
                      className="px-2.5 py-1.5 rounded-md bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-60"
                    >
                      Yes, remove
                    </button>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <IconButton label="Move up" disabled={busy || index === 0} onClick={() => move(partner, "up")}>
                      <ArrowUp className="h-4 w-4" />
                    </IconButton>
                    <IconButton
                      label="Move down"
                      disabled={busy || index === partners.length - 1}
                      onClick={() => move(partner, "down")}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </IconButton>
                    <IconButton label="Edit" onClick={() => edit(partner)}>
                      <Pencil className="h-4 w-4" />
                    </IconButton>
                    <IconButton label="Remove" danger onClick={() => setConfirmId(partner.id)}>
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function IconButton({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "p-2 rounded-lg border border-transparent transition-colors disabled:opacity-30 disabled:cursor-not-allowed",
        danger
          ? "text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
          : "text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-white/5"
      )}
    >
      {children}
    </button>
  );
}
