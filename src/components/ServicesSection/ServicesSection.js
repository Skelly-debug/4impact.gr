import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';

// Custom hook for detecting when an element is in viewport
const useInView = (options = { threshold: 0.1, triggerOnce: true }) => {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        if (options.triggerOnce && ref.current) {
          observer.unobserve(ref.current);
        }
      } else if (!options.triggerOnce) {
        setIsInView(false);
      }
    }, options);

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [options.threshold, options.triggerOnce]);

  return { ref, isInView };
};

// Full class names written out so Tailwind can generate them
// (dynamic `delay-${delay}` strings are never picked up by the compiler).
const DELAY_CLASSES = {
  300: 'delay-300',
  600: 'delay-[600ms]',
};

// Animated component that fades in when scrolled into view
const AnimatedElement = ({ children, className = "", animation = "fade-up", delay = 0 }) => {
  const { ref, isInView } = useInView({ threshold: 0.1 });
  
  const getAnimationClass = () => {
    switch(animation) {
      case 'fade-up':
        return isInView 
          ? "opacity-100 translate-y-0" 
          : "opacity-0 translate-y-16";
      case 'fade-in':
        return isInView 
          ? "opacity-100" 
          : "opacity-0";
      case 'slide-in-right':
        return isInView 
          ? "opacity-100 translate-x-0" 
          : "opacity-0 -translate-x-16";
      case 'slide-in-left':
        return isInView 
          ? "opacity-100 translate-x-0" 
          : "opacity-0 translate-x-16";
      case 'scale-up':
        return isInView 
          ? "opacity-100 scale-100" 
          : "opacity-0 scale-95";
      default:
        return isInView 
          ? "opacity-100" 
          : "opacity-0";
    }
  };

  return (
    <div
      ref={ref}
      className={`transform transition-all duration-1000 ease-out motion-reduce:transition-none motion-reduce:transform-none ${getAnimationClass()} ${DELAY_CLASSES[delay] ?? ''} ${className}`}
    >
      {children}
    </div>
  );
};

const labelClass =
  "absolute px-5 py-3 rounded-2xl border border-brand/60 bg-ink/90 font-bold text-brand";

const ServicesSection = () => {
  return (
    <div className="w-full bg-ink bg-[radial-gradient(ellipse_at_85%_45%,rgba(55,193,222,0.22),transparent_60%),radial-gradient(ellipse_at_0%_0%,rgba(55,193,222,0.10),transparent_55%)] text-white px-6 py-24 md:px-12 md:py-32 lg:px-20 flex flex-col md:flex-row justify-between items-center gap-14 min-h-[85vh] overflow-hidden">
      <div className="md:w-1/2 mb-12 md:mb-0 md:pr-8">
        <AnimatedElement animation="fade-up">
          <h2 className="section-title on-dark mb-10 text-[clamp(2.4rem,4.8vw,4.25rem)] leading-[1.05]">
            Μαζί πετυχαίνουμε το{" "}
            <span className="text-brand">Impact</span>{" "}
            που ονειρεύεστε!
          </h2>
        </AnimatedElement>
        
        <AnimatedElement animation="fade-up" delay="300">
          <p className="text-lg md:text-xl text-white/80 leading-relaxed mb-10 max-w-xl">
            Με έμφαση στο{" "}
            <span className="font-bold text-brand transition-all duration-300 ease-in-out hover:text-brand-deep inline-block">
              impact
            </span>
            , την{" "}
            <span className="font-bold text-brand transition-all duration-300 ease-in-out hover:text-brand-deep inline-block">
              αυθεντικότητα
            </span>
            , τη{" "}
            <span className="font-bold text-brand transition-all duration-300 ease-in-out hover:text-brand-deep inline-block">
              συνδιαμόρφωση 
            </span>
            {" "}και τη{" "}
            <span className="font-bold text-brand transition-all duration-300 ease-in-out hover:text-brand-deep inline-block">
              συνέπεια
            </span>
            , βοηθάμε τον οργανισμό σας να επικοινωνήσει το όραμα και τις
            αξίες του με ουσιαστική απήχηση και μετρήσιμα αποτελέσματα.
          </p>
        </AnimatedElement>

        <AnimatedElement animation="scale-up" delay="600">
          {/* Link styled as the button: a <button> inside a <Link> is invalid HTML */}
          <Link href="/services" className="btn inline-flex items-center gap-3 shadow-[0_12px_40px_rgba(55,193,222,0.35)]">
            Δείτε πώς μπορούμε να σας βοηθήσουμε!
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </AnimatedElement>

        <AnimatedElement animation="fade-up" delay="600">
          <ul className="mt-10 pt-7 border-t border-white/10 flex flex-wrap gap-2.5">
            {["Στρατηγικές επικοινωνίας", "Σχέσεις με τα ΜΜΕ", "Διαχείριση κρίσης", "Εκπαιδευτικά πακέτα"].map((tag) => (
              <li key={tag} className="px-4 py-2 rounded-full border border-brand/45 text-brand-tint text-sm font-medium">
                {tag}
              </li>
            ))}
          </ul>
        </AnimatedElement>
      </div>
      
      <AnimatedElement animation="slide-in-left" className="hidden md:block md:w-1/2">
        <div className="[perspective:1500px] py-[6vw] w-[80%] mx-auto">
          <div className="relative [transform-style:preserve-3d] [transform:rotateY(-16deg)_rotateX(6deg)_rotateZ(1deg)] hover:[transform:rotateY(0deg)_rotateX(0deg)] transition-transform duration-700 ease-out motion-reduce:transition-none">
            {/* glowing "floor" ring under the scene */}
            <div aria-hidden="true" className="absolute top-[60%] left-[-5%] w-[110%] aspect-square rounded-full border-2 border-brand/40 shadow-[0_0_60px_rgba(55,193,222,0.25)] [transform:rotateX(90deg)_translateZ(-40px)]" />

            {/* cyan plate behind the photo for depth */}
            <div aria-hidden="true" className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand to-brand-dark [transform:translate3d(44px,44px,-70px)]" />

            <div className="relative rounded-3xl overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.55)]">
              <img 
                src="/images/portfolio.jpg" 
                alt="Professional team collaborating on a project" 
                className="w-full h-auto block grayscale-[40%] hover:grayscale-0 transition duration-500"
              />
            </div>

            {/* floating labels, repeat words already in the copy */}
            <span aria-hidden="true" className={`${labelClass} -top-5 right-8 [transform:translateZ(150px)]`}>impact</span>
            <span aria-hidden="true" className={`${labelClass} bottom-16 -left-10 [transform:translateZ(130px)]`}>αυθεντικότητα</span>
            <span aria-hidden="true" className={`${labelClass} -bottom-6 right-10 [transform:translateZ(160px)] bg-[#37C1DE] text-ink`}>συνέπεια</span>
          </div>
        </div>
      </AnimatedElement>
    </div>
  );
};

export default ServicesSection;