"use client";

import React, { useState, useRef, useEffect } from "react";
import Navbar from "@/components/NavBar/Navbar";
import Footer from "@/components/Footer/Footer";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import ScrollIndicator from "@/components/ScrollIndicator/ScrollIndicator";
import { AnimatedElement } from "@/components/Animations/Animations";
import Link from "next/link";

// Same titles, images and ids as ServicesCards
const services = [
  {
    id: 1,
    title: "Στρατηγική επικοινωνίας με πραγματικό Αντίκτυπο",
    image: "/images/service3.jpg",
  },
  {
    id: 2,
    title: "Στρατηγικός σχεδιασμός και παραγωγή περιεχομένου",
    image: "/images/service2.jpg",
  },
  {
    id: 3,
    title: "Σχέσεις με ΜΜΕ",
    image: "/images/service7.jpg",
  },
  {
    id: 4,
    title: "Στήριξη επιχειρήσεων για ένα κοινωνικά υπεύθυνο μέλλον",
    image: "/images/service4.jpg",
  },
  {
    id: 5,
    title: "Συμβουλευτική επικοινωνίας και διαχείρισης κρίσης",
    image: "/images/service6.jpg",
  },
  {
    id: 6,
    title: "Εκπαιδευτικά πακέτα",
    image: "/images/service5.jpg",
  },
];

// Custom hook for detecting when an element is in viewport
function useInView(ref, options = { threshold: 0.1 }) {
  const [isInView, setIsInView] = useState(false);
  const [showTitle, setShowTitle] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTitle(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting);
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, options]);

  return { isInView, showTitle };
}

// Tracks a CSS media query (false on the server / first render)
function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}

// Animated component that fades in when scrolled into view
function AnimatedSection({ children, className = "" }) {
  const ref = useRef(null);
  const { isInView } = useInView(ref);

  return (
    <div
      ref={ref}
      className={`transform transition-all duration-700 ${
        isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// 3D services stage
// Mobile order: intro -> card stack (swipe / arrows) -> list of links
// Desktop: intro + list on the left, card stack on the right
function ServicesStage() {
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const touchStart = useRef(null);
  const isMobile = useMediaQuery("(max-width: 639px)");

  const go = (dir) =>
    setActive((a) => (a + dir + services.length) % services.length);

  // Mouse-only tilt (touch devices skip it)
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 8, y: px * 12 });
  };

  // Swipe left / right on the stage
  const onTouchStart = (e) => {
    touchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    // Only count mostly-horizontal swipes
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      go(dx < 0 ? 1 : -1);
    }
  };

  // Card spread settings (tighter on phones)
  const spread = isMobile ? 38 : 42;
  const depth = isMobile ? 110 : 150;
  const rotate = isMobile ? 14 : 20;
  const maxVisible = isMobile ? 1 : 2;

  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
      {/* 1. INTRO */}
      <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
        <div className="flex items-center gap-3 mb-5 md:mb-6">
          <span className="h-[3px] w-10 bg-[#2EB8E0]" />
          <span className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-[#0F8CA3]">
            Τι προσφέρουμε
          </span>
        </div>

        <p className="text-base sm:text-lg md:text-xl font-semibold leading-snug tracking-tight text-ink">
          Στοχευμένες στρατηγικές επικοινωνίας για το σύνολο του{" "}
          <span className="bg-[linear-gradient(transparent_62%,rgba(46,184,224,0.4)_62%)]">
            Brand σας
          </span>{" "}
          ή για συγκεκριμένα projects, ανάπτυξη και διαχείριση digital και
          offline περιεχομένου, διαχείριση σχέσεων με τα ΜΜΕ, σχεδιασμός έργων
          εταιρικής κοινωνικής ευθύνης, συμβουλευτική επικοινωνίας και
          διαχείρισης κρίσης, καθώς και εκπαιδευτικά πακέτα.
        </p>

        <div className="mt-5 md:mt-6 flex gap-4">
          <span className="w-1 shrink-0 rounded-full bg-[#2EB8E0]" />
          <p className="text-sm md:text-base leading-relaxed text-ink/70">
            Αυτές είναι οι βασικές υπηρεσίες που προσφέρουμε και ανυπομονούμε
            να καλύψουμε και τις δικές σας ανάγκες με καινοτόμες ιδέες και
            προσήλωση στην επίτευξη των στόχων σας.
          </p>
        </div>
      </div>

      {/* 2. STAGE */}
      <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 lg:self-center">
        <div
          className="relative h-[400px] sm:h-[480px] md:h-[540px]"
          style={{ perspective: "1400px", touchAction: "pan-y" }}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Giant outlined numbers */}
          {services.map((s, i) => (
            <span
              key={s.id}
              aria-hidden="true"
              className={`pointer-events-none select-none absolute right-0 top-1/2 -translate-y-1/2 text-[9rem] sm:text-[14rem] md:text-[22rem] font-black leading-none text-transparent transition-all duration-700 ${
                i === active ? "opacity-100 scale-100" : "opacity-0 scale-95"
              }`}
              style={{ WebkitTextStroke: "2px rgba(46,184,224,0.35)" }}
            >
              0{i + 1}
            </span>
          ))}

          {/* Tilting 3D layer */}
          <div
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            {services.map((s, i) => {
              const offset = i - active;
              const abs = Math.abs(offset);
              const isActive = offset === 0;
              const hidden = abs > maxVisible;

              return (
                <div
                  key={s.id}
                  onClick={() => !isActive && setActive(i)}
                  className={`absolute left-1/2 top-1/2 w-[240px] sm:w-[300px] bg-white border border-ink/10 border-t-8 border-t-ink shadow-2xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive ? "cursor-default" : "cursor-pointer"
                  }`}
                  style={{
                    transform: `translate(-50%, -50%) translate3d(${
                      offset * spread
                    }%, 0, ${-abs * depth}px) rotateY(${
                      offset * -rotate
                    }deg) scale(${isActive ? 1 : 0.94})`,
                    opacity: hidden ? 0 : 1 - abs * 0.22,
                    zIndex: 10 - abs,
                    pointerEvents: hidden ? "none" : "auto",
                  }}
                >
                  <div className="h-36 sm:h-52 overflow-hidden bg-ink">
                    <img
                      src={s.image}
                      alt={s.title}
                      className={`h-full w-full object-cover transition-all duration-700 ${
                        isActive ? "grayscale-0 scale-105" : "grayscale"
                      }`}
                    />
                  </div>
                  <div className="p-4 sm:p-6">
                    <span className="text-xs font-bold tracking-[0.2em] text-[#0F8CA3]">
                      0{i + 1}
                    </span>
                    <h3 className="mt-2 text-base sm:text-xl font-black tracking-tight leading-tight text-ink">
                      {s.title}
                    </h3>
                    <Link
                      href={`/services/service${s.id}`}
                      tabIndex={isActive ? 0 : -1}
                      className={`mt-3 sm:mt-5 inline-flex items-center gap-1 py-2 text-sm font-bold text-[#0F8CA3] transition-opacity duration-300 ${
                        isActive
                          ? "opacity-100"
                          : "opacity-0 pointer-events-none"
                      }`}
                    >
                      Learn More <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Prev / counter / next */}
        <div className="mt-4 sm:mt-6 flex items-center justify-center lg:justify-end gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous service"
            className="h-12 w-12 rounded-full border border-ink/20 flex items-center justify-center text-ink active:bg-ink active:text-paper hover:bg-ink hover:text-paper transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="min-w-[4.5rem] text-center text-sm font-bold tabular-nums text-ink/60">
            0{active + 1} / 0{services.length}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next service"
            className="h-12 w-12 rounded-full border border-ink/20 flex items-center justify-center text-ink active:bg-ink active:text-paper hover:bg-ink hover:text-paper transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* 3. LIST (every row is a link) */}
      <ol className="border-t border-ink/15 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-2">
        {services.map((s, i) => {
          const isActive = i === active;
          return (
            <li key={s.id} className="border-b border-ink/15">
              <Link
                href={`/services/service${s.id}`}
                // Hover previews the card on desktop; touch taps just navigate
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(i);
                }}
                onFocus={() => setActive(i)}
                className="group relative flex items-center gap-4 sm:gap-5 min-h-[56px] py-3 pr-2"
                aria-current={isActive ? "true" : undefined}
              >
                <span
                  className={`text-sm font-bold tabular-nums transition-colors duration-300 ${
                    isActive ? "text-[#0F8CA3]" : "text-ink/30"
                  }`}
                >
                  0{i + 1}
                </span>
                <span
                  className={`flex-1 text-base md:text-lg font-bold leading-tight transition-all duration-300 ${
                    isActive
                      ? "text-ink lg:translate-x-2"
                      : "text-ink/50 lg:text-ink/40 group-hover:text-ink/70"
                  }`}
                >
                  {s.title}
                </span>
                <ArrowRight
                  size={18}
                  className={`shrink-0 transition-all duration-300 ${
                    isActive
                      ? "text-[#0F8CA3] translate-x-0 opacity-100"
                      : "text-ink/30 -translate-x-1 opacity-100 lg:opacity-0"
                  }`}
                />
                <span
                  className={`absolute bottom-[-1px] left-0 h-[2px] bg-[#2EB8E0] transition-all duration-500 ${
                    isActive ? "w-full" : "w-0"
                  }`}
                />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ServicesClient() {
  const titleRef = useRef(null);
  const { showTitle } = useInView(titleRef);

  return (
    <div className="bg-paper text-ink min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <div className="hero flex flex-col">
        <div className="flex-grow relative">
          <img
            className="hero-media"
            src="images/SERVICES.jpg"
            alt="Background Image"
          />
          {/* Overlay with gradient effect */}
          <div className="hero-shade"></div>

          {/* Hero Title */}
          <div className="hero-inner">
            <div className="hero-copy">
              <h1
                className={`hero-title transition-all duration-1000 ease-out ${
                  showTitle
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                }`}
              >
                Υπηρεσίες
              </h1>
            </div>
          </div>
        </div>
        <ScrollIndicator />
      </div>

      {/* Main Content */}
      <div className="bg-paper py-12 md:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <AnimatedSection className="max-w-7xl mx-auto">
          <ServicesStage />
        </AnimatedSection>
      </div>

      {/* Call to Action Section */}
      <AnimatedElement animation="fade-up" delay={300}>
        <div className="cta-band">
          <div className="cta-inner">
            <h2 className="cta-title">Έτοιμοι να κάνουμε τη διαφορά;</h2>
            <p className="cta-text">
              Ανακαλύψτε πώς μπορούμε να συνεργαστούμε για να επιτύχετε τους
              στρατηγικούς σας στόχους
            </p>
            <Link className="btn btn-ink" href="/contact">
              Ας συνεργαστούμε
            </Link>
          </div>
        </div>
      </AnimatedElement>

      <Footer />
    </div>
  );
}

export default ServicesClient;