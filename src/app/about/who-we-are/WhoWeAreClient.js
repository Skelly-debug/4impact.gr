"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Navbar from "@/components/NavBar/Navbar";
import Footer from "@/components/Footer/Footer";
import Bio from "@/components/CV/bio";
import Link from "next/link";
import LogoSlider from "@/components/LogoSlider/LogoSlider";
import { Users, Zap, TrendingUp, Repeat, Handshake, Globe } from "lucide-react";
import { AnimatedElement } from "@/components/Animations/Animations";
import ScrollIndicator from "@/components/ScrollIndicator/ScrollIndicator";
import TiltCard from "@/components/About/TiltCard";
import "@/components/About/about.css";

const VALUES = [
  { title: "Άνθρωπος", Icon: Users },
  { title: "Αντίκτυπος", Icon: Zap },
  { title: "Αποτελεσματικότητα", Icon: TrendingUp },
  { title: "Συνέπεια", Icon: Repeat },
  { title: "Συνδιαμόρφωση", Icon: Handshake },
  { title: "Συμπερίληψη", Icon: Globe },
];

export default function WhoWeArePage({ partners = [] }) {
  const [showTitle, setShowTitle] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowTitle(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-paper text-ink overflow-hidden">
      <Navbar />

      {/* Hero */}
      <div className="hero">
        <div className="absolute w-full h-full">
          <Image
            className="hero-media"
            src="/images/poioi-eimaste.jpg"
            alt="Our Team"
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="hero-shade"></div>
        <div className="hero-inner">
          <div className="hero-copy">
            <h1
              className={`hero-title transition-all duration-1000 ease-out ${
                showTitle ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
            >
              Σχετικά με εμάς
            </h1>
          </div>
        </div>
      </div>
      <ScrollIndicator />

      {/* Mission */}
      <div className="wrap py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-20">
          <div className="lg:sticky lg:top-28 self-start">
            <h2 className="section-title">Η αποστολή μας</h2>
          </div>
          <div className="border-l-8 border-brand pl-6 md:pl-12 py-2 space-y-8">
            <AnimatedElement animation="fade-up">
              <p className="text-xl md:text-[1.7rem] text-ink/85 leading-snug">
                Η επικοινωνία που πετυχαίνει πραγματικό αντίκτυπο και αλλαγή. Η επικοινωνία που καταφέρνει να συγκινεί, να προκαλεί αλλαγές συμπεριφοράς, να συνδέει ουσιαστικά τους οργανισμούς με τα κοινά τους.
              </p>
            </AnimatedElement>
            <AnimatedElement animation="fade-up" delay={300}>
              <p className="text-xl md:text-[1.7rem] text-ink/85 leading-snug">
                Η επικοινωνία που διαμορφώνει τάσεις και αντιλήψεις, με συναίσθηση της ευθύνης της απέναντι στον κόσμο μας. Αυτή η επικοινωνία είναι η δική μας αποστολή και κάθε μας συνεργασία έχει στον πυρήνα της την αλλαγή που θέλουμε να πετύχουμε «εκεί έξω», μαζί με όσους μας εμπιστεύονται.
              </p>
            </AnimatedElement>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-brand-tint py-20 md:py-28">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-20">
            <div className="lg:sticky lg:top-28 self-start">
              <h2 className="section-title">Οι Αξίες μας</h2>
            </div>
            <ul className="border-t-2 border-ink/80">
              {VALUES.map(({ title, Icon }, index) => (
                <li key={title} className="border-b border-ink/20">
                  <AnimatedElement animation="fade-up" delay={index * 80}>
                    <div className="group flex items-center gap-5 md:gap-8 py-6 md:py-8 transition-all duration-300 hover:pl-3 md:hover:pl-5">
                      <span className="w-10 md:w-14 text-lg md:text-xl font-black text-brand-deep tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="flex-1 text-2xl md:text-4xl font-black tracking-tight text-ink leading-tight">
                        {title}
                      </h3>
                      <span className="flex w-12 h-12 md:w-14 md:h-14 shrink-0 items-center justify-center bg-brand text-ink rounded-full transition-transform duration-300 group-hover:scale-110">
                        <Icon size={26} strokeWidth={2.25} aria-hidden="true" />
                      </span>
                    </div>
                  </AnimatedElement>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Partners */}
      {partners.length > 0 && (
      <AnimatedElement animation="fade-in" delay={300}>
        <div className="bg-paper-deep py-20 md:py-28">
          <h2 className="section-title wrap mb-8">Συνεργασίες</h2>
          <p className="wrap md:pr-[30%] text-xl text-ink/75 mb-12 leading-relaxed">
            Είμαστε περήφανοι για τις συνεργασίες που έχουμε αναπτύξει με οργανισμούς που μοιράζονται το όραμά μας για θετικό κοινωνικό αντίκτυπο.
          </p>
          <LogoSlider logos={partners} />
        </div>
      </AnimatedElement>
      )}

      {/* Bio */}
      <AnimatedElement animation="fade-in" delay={300}>
        <div className="wrap py-20 md:py-28">
          <Bio />
        </div>
      </AnimatedElement>

      {/* Call to action */}
      <AnimatedElement animation="fade-up" delay={300}>
        <div className="cta-band">
          <div className="cta-inner">
            <h2 className="cta-title">Έτοιμοι να συνεργαστούμε;</h2>
            <p className="cta-text">
              Ελάτε να μοιραστείτε το όραμά σας μαζί μας και να ανακαλύψουμε πώς μπορούμε να δημιουργήσουμε τον αντίκτυπο που θέλετε να έχετε.
            </p>
            <Link className="btn btn-ink" href="/contact">
              Επικοινωνήστε μαζί μας
            </Link>
          </div>
        </div>
      </AnimatedElement>

      <Footer />
    </div>
  );
}
