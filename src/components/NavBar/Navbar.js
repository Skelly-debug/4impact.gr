"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "Αρχική" },
  { href: "/services", label: "Υπηρεσίες" },
  { href: "/blog", label: "Blog" },
  { href: "/about/who-we-are", label: "Σχετικά με εμάς" },
];

const CTA = { href: "/contact", label: "Επικοινωνία" };

function isActive(path, href) {
  if (href === "/") return path === "/";
  // "/about/who-we-are" should stay active for anything under /about
  const base = href.startsWith("/about") ? "/about" : href;
  return path === base || path.startsWith(base + "/");
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [path, setPath] = useState("");

  useEffect(() => {
    setPath(window.location.pathname);
  }, []);

  // Soft background only once the page has moved
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll + close on Escape while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50">
        {/* Background: invisible at the top, fades in on scroll, and dissolves
            at its lower edge so there is no hard line or box. */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-ink/80 backdrop-blur-lg transition-opacity duration-500 ${
            scrolled && !isOpen ? "opacity-100" : "opacity-0"
          }`}
          style={{
            maskImage: "linear-gradient(to bottom, black 55%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 55%, transparent)",
          }}
        />

        <div
          className={`flex justify-between items-center max-w-[1400px] mx-auto px-4 md:px-12 transition-[padding] duration-500 ${
            scrolled ? "py-1" : "py-3"
          }`}
        >
          <a
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center transition-transform duration-300 ease-out hover:scale-105"
          >
            <img
              className={`object-contain transition-all duration-500 ${
                scrolled ? "w-14 h-14" : "w-[4.25rem] h-[4.25rem]"
              }`}
              src="../images/logo.png"
              alt="Logo"
            />
          </a>

          {/* Desktop */}
          <nav className="hidden lg:flex items-center gap-9">
            {LINKS.map(({ href, label }) => {
              const active = isActive(path, href);
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative py-2 text-[15px] font-semibold tracking-wide transition-colors duration-200 ${
                    active ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {label}
                  {/* hover: a thin line draws in */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 -bottom-0.5 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                  {/* current page: one small brand dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -bottom-2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand transition-all duration-300 ${
                      active ? "scale-100 opacity-100" : "scale-0 opacity-0"
                    }`}
                  />
                </a>
              );
            })}

            <a
              href={CTA.href}
              className="group relative py-2 text-[15px] font-bold tracking-wide text-brand transition-colors duration-200 hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-current transition-transform duration-300 group-hover:scale-150"
                />
                {CTA.label}
              </span>
            </a>
          </nav>

          {/* Mobile toggle: two lines that fold into an X */}
          <button
            type="button"
            className="lg:hidden relative w-12 h-12 flex items-center justify-center"
            onClick={() => setIsOpen((v) => !v)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <span className="flex flex-col gap-[6px] w-6">
              <span
                className={`block h-0.5 w-6 bg-white rounded-full transition-transform duration-300 ease-out ${
                  isOpen ? "translate-y-[4px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-0.5 bg-white rounded-full ml-auto transition-all duration-300 ease-out ${
                  isOpen ? "w-6 -translate-y-[4px] -rotate-45" : "w-4"
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      {/* Mobile menu: full-screen, no panel, links just float on the page */}
      <div
        id="mobile-menu"
        aria-hidden={!isOpen}
        className={`lg:hidden fixed inset-0 z-40 bg-ink/95 backdrop-blur-xl transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <nav className="h-full flex flex-col justify-center px-8">
          <ul className="space-y-5">
            {[...LINKS, CTA].map(({ href, label }, i) => {
              const active = isActive(path, href);
              const isCta = href === CTA.href;
              return (
                <li
                  key={href}
                  className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
                    isOpen
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                  style={{ transitionDelay: isOpen ? `${120 + i * 60}ms` : "0ms" }}
                >
                  <a
                    href={href}
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`group inline-flex items-center gap-3 text-4xl font-black tracking-tight transition-colors duration-200 ${
                      isCta
                        ? "text-brand mt-4"
                        : active
                        ? "text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full bg-brand transition-all duration-300 ${
                        active
                          ? "scale-100 opacity-100"
                          : "scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                      }`}
                    />
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}

export default Navbar;