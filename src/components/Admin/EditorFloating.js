"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Bold,
  Copy,
  Eraser,
  ExternalLink,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
  Pilcrow,
  Quote,
  Redo2,
  Scissors,
  Strikethrough,
  Trash2,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { cx } from "./ui";

/* Floating bar shown above highlighted text. Buttons use mouse-down (not click)
   so the highlight stays in the editor while you format. */

const BUBBLE_ITEMS = [
  ["bold", "Bold", Bold],
  ["italic", "Italic", Italic],
  ["underline", "Underline", Underline],
  ["strike", "Strikethrough", Strikethrough],
  null,
  ["h2", "Heading", Heading2],
  ["h3", "Subheading", Heading3],
  ["quote", "Quote", Quote],
  null,
  ["link", "Link", Link2],
  ["clear", "Clear formatting", Eraser],
];

export function BubbleBar({ pos, active, onAction }) {
  if (!pos) return null;
  const left = Math.max(130, Math.min(pos.x, window.innerWidth - 130));
  return (
    <div
      role="toolbar"
      aria-label="Format selected text"
      onMouseDown={(e) => e.preventDefault()}
      style={{
        position: "fixed",
        left,
        top: pos.above ? pos.top - 10 : pos.bottom + 10,
        transform: pos.above ? "translate(-50%, -100%)" : "translate(-50%, 0)",
      }}
      className="z-50 flex items-center gap-0.5 rounded-lg bg-[#0F1B2D] text-white shadow-2xl ring-1 ring-white/10 p-1"
    >
      {BUBBLE_ITEMS.map((item, index) =>
        item === null ? (
          <span key={index} className="w-px h-5 mx-0.5 bg-white/20" aria-hidden="true" />
        ) : (
          <button
            key={item[0]}
            type="button"
            title={item[1]}
            aria-label={item[1]}
            aria-pressed={Boolean(active[item[0]])}
            onMouseDown={(e) => {
              e.preventDefault();
              onAction(item[0]);
            }}
            className={cx(
              "p-1.5 rounded-md transition-colors",
              active[item[0]] ? "bg-[#1A9EDB] text-white" : "text-slate-200 hover:bg-white/15"
            )}
          >
            {(() => {
              const Icon = item[2];
              return <Icon className="h-4 w-4" />;
            })()}
          </button>
        )
      )}
    </div>
  );
}

/* Right-click menu inside the editor. Hold Shift while right-clicking to get
   the browser's own menu (spell-check suggestions). */

function Item({ icon: Icon, label, hint, danger, active, onPick }) {
  return (
    <button
      type="button"
      role="menuitem"
      onMouseDown={(e) => {
        e.preventDefault();
        onPick();
      }}
      className={cx(
        "w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm text-left transition-colors",
        danger ? "text-red-500 hover:bg-red-500/10" : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10",
        active && "font-semibold text-[#1A9EDB]"
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0 opacity-70" />
      <span className="flex-1">{label}</span>
      {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
    </button>
  );
}

const Sep = () => <div className="my-1 h-px bg-slate-200 dark:bg-white/10" role="separator" />;

export function ContextMenu({ menu, active, onAction, onClose }) {
  const ref = useRef(null);
  const [place, setPlace] = useState({ left: menu.x, top: menu.y });

  // Keep the menu fully on screen.
  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    setPlace({
      left: Math.max(8, Math.min(menu.x, window.innerWidth - box.width - 8)),
      top: Math.max(8, Math.min(menu.y, window.innerHeight - box.height - 8)),
    });
  }, [menu.x, menu.y]);

  useEffect(() => {
    const away = (e) => {
      if (!ref.current?.contains(e.target)) onClose();
    };
    const key = (e) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", away, true);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("mousedown", away, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const pick = (key) => () => {
    onClose();
    onAction(key);
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Editor options"
      style={{ position: "fixed", left: place.left, top: place.top }}
      className="z-[70] w-60 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C2E] shadow-2xl p-1.5"
    >
      {menu.img && (
        <>
          <Item icon={Pencil} label="Image description…" onPick={pick("alt")} />
          <Item icon={Trash2} label="Remove image" danger onPick={pick("removeImage")} />
          <Sep />
        </>
      )}
      {menu.link && (
        <>
          <Item icon={ExternalLink} label="Open link" onPick={pick("openLink")} />
          <Item icon={Link2} label="Edit link…" onPick={pick("editLink")} />
          <Item icon={Unlink} label="Remove link" danger onPick={pick("unlink")} />
          <Sep />
        </>
      )}

      <Item icon={Bold} label="Bold" hint="Ctrl+B" active={active.bold} onPick={pick("bold")} />
      <Item icon={Italic} label="Italic" hint="Ctrl+I" active={active.italic} onPick={pick("italic")} />
      <Item icon={Underline} label="Underline" hint="Ctrl+U" active={active.underline} onPick={pick("underline")} />
      <Item icon={Strikethrough} label="Strikethrough" active={active.strike} onPick={pick("strike")} />
      <Sep />
      <Item icon={Heading2} label="Heading" active={active.h2} onPick={pick("h2")} />
      <Item icon={Heading3} label="Subheading" active={active.h3} onPick={pick("h3")} />
      <Item icon={Pilcrow} label="Normal paragraph" onPick={pick("p")} />
      <Item icon={Quote} label="Quote" active={active.quote} onPick={pick("quote")} />
      <Item icon={List} label="Bulleted list" active={active.ul} onPick={pick("ul")} />
      <Item icon={ListOrdered} label="Numbered list" active={active.ol} onPick={pick("ol")} />
      <Sep />
      <Item icon={Link2} label="Link…" hint="Ctrl+K" onPick={pick("link")} />
      <Item icon={ImagePlus} label="Insert image…" onPick={pick("image")} />
      <Sep />
      {menu.hasSelection && (
        <>
          <Item icon={Scissors} label="Cut" hint="Ctrl+X" onPick={pick("cut")} />
          <Item icon={Copy} label="Copy" hint="Ctrl+C" onPick={pick("copy")} />
        </>
      )}
      <Item icon={Eraser} label="Clear formatting" onPick={pick("clear")} />
      <Item icon={Undo2} label="Undo" hint="Ctrl+Z" onPick={pick("undo")} />
      <Item icon={Redo2} label="Redo" hint="Ctrl+Y" onPick={pick("redo")} />
    </div>
  );
}
