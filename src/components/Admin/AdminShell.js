"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  BarChart3,
  ExternalLink,
  FileText,
  Handshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { AdminThemeContext } from "./AdminTheme";
import { Spinner, cx } from "./ui";

const NAV = [
  {
    section: "Analytics",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Blog analytics", href: "/admin/blog-analytics", icon: BarChart3 },
    ],
  },
  {
    section: "Content",
    items: [
      { label: "Articles", href: "/admin/articles", icon: FileText },
      { label: "Partners", href: "/admin/partners", icon: Handshake },
    ],
  },
];

const SITE_LINKS = [
  { label: "Home", href: "/home" },
  { label: "Blog", href: "/blog" },
  { label: "Services", href: "/services" },
];

const PAGES = {
  "/admin": { title: "Dashboard", subtitle: "Website traffic from Google Analytics" },
  "/admin/blog-analytics": {
    title: "Blog analytics",
    subtitle: "Which articles readers click, open and actually read",
  },
  "/admin/articles": {
    title: "Articles",
    subtitle: "Review, edit, and publish content for the 4Impact blog",
  },
  "/admin/partners": {
    title: "Partners",
    subtitle: "Logos shown in the Συνεργασίες slider on the website",
  },
};

function NavLink({ item, active, onNavigate }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cx(
        "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
        active ? "bg-[#1A9EDB]/20 text-[#1A9EDB]" : "text-slate-400 hover:bg-white/5 hover:text-white"
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {item.label}
    </Link>
  );
}

function SidebarContent({ pathname, session, onNavigate }) {
  return (
    <>
      <div className="px-5 pt-7 pb-6 border-b border-white/10">
        <div className="text-[#1A9EDB] font-black text-lg leading-none tracking-tight">
          4IMP<span className="text-white">ACT</span>
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] mt-0.5 font-medium">
          Communications
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pt-5 space-y-6">
        {NAV.map((group) => (
          <div key={group.section} className="space-y-1">
            <p className="px-4 text-[10px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
              {group.section}
            </p>
            {group.items.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={item.href === "/admin" ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}

        <div className="space-y-1">
          <p className="px-4 text-[10px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
            View site
          </p>
          {SITE_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-between gap-3 px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              {link.label}
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          ))}
        </div>
      </nav>

      <div className="px-4 py-5 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-[#1A9EDB]/20 flex items-center justify-center text-[#1A9EDB] font-bold text-xs">
            {session?.user?.name?.[0]?.toUpperCase() || "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{session?.user?.name || "Admin"}</p>
            <p className="text-[10px] text-slate-500 truncate">{session?.user?.email || ""}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/home" })}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-white/5 hover:text-red-400 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </>
  );
}

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/auth");
    },
  });

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dark, setDark] = useState(false);

  // Restore the saved theme after mount (avoids a hydration mismatch).
  useEffect(() => {
    try {
      if (localStorage.getItem("admin-theme") === "dark") setDark(true);
    } catch {}
  }, []);

  const toggleTheme = () => {
    setDark((current) => {
      const next = !current;
      try {
        localStorage.setItem("admin-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  useEffect(() => setMobileNavOpen(false), [pathname]);

  if (status !== "authenticated") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F7F8FA]">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  const page =
    PAGES[pathname] ||
    (pathname.startsWith("/admin/articles/")
      ? { title: "Article editor", subtitle: "Write, format and publish" }
      : PAGES["/admin"]);

  return (
    <AdminThemeContext.Provider value={{ dark, toggle: toggleTheme }}>
      <div className={cx(dark && "dark")}>
        <div className="flex min-h-screen bg-[#F7F8FA] dark:bg-[#0B1424] text-slate-800 dark:text-slate-100">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:flex flex-col w-60 bg-[#0F1B2D] fixed top-0 left-0 bottom-0 z-40">
            <SidebarContent pathname={pathname} session={session} />
          </aside>

          {/* Sidebar (mobile drawer) */}
          {mobileNavOpen && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setMobileNavOpen(false)}
              />
              <aside className="relative flex flex-col w-64 bg-[#0F1B2D] shadow-2xl">
                <button
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close menu"
                  className="absolute top-5 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <SidebarContent
                  pathname={pathname}
                  session={session}
                  onNavigate={() => setMobileNavOpen(false)}
                />
              </aside>
            </div>
          )}

          {/* Main column */}
          <div className="lg:ml-60 flex-1 min-w-0 flex flex-col">
            <header className="sticky top-0 z-30 bg-[#F7F8FA]/80 dark:bg-[#0B1424]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white truncate">
                  {page.title}
                </h1>
                <p className="hidden sm:block text-xs text-slate-400 truncate">{page.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleTheme}
                  title={dark ? "Switch to light mode" : "Switch to dark mode"}
                  aria-label="Toggle dark mode"
                  className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setMobileNavOpen(true)}
                  title="Open menu"
                  aria-label="Open menu"
                  className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  <Menu className="h-4 w-4" />
                </button>
              </div>
            </header>

            <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 w-full max-w-[1400px] mx-auto">{children}</main>
          </div>
        </div>
      </div>
    </AdminThemeContext.Provider>
  );
}
