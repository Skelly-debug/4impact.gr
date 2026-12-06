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
import ImpactScene from "@/components/About/ImpactScene";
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

export default function WhoWeArePage() {
  const [showTitle, setShowTitle] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowTitle(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-paper text-ink overflow-hidden">
      <Navbar />

      {/* Hero */}
      <div className="hero hero-3d">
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
        <ImpactScene />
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
      <div className="relative bg-ink py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
              backgroundSize: "32px 32px",
            }}
          ></div>
        </div>

        <div className="wrap relative z-10">
          <h2 className="section-title on-dark mb-16">Οι Αξίες μας</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {VALUES.map(({ title, Icon }, index) => (
              <AnimatedElement key={title} animation="fade-up" delay={(index % 3) * 150}>
                <TiltCard className="group bg-ink-soft border border-white/10 hover:border-brand p-8 md:p-10 min-h-[220px] flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div className="tilt-icon w-14 h-14 flex items-center justify-center bg-brand text-ink">
                      <Icon size={28} strokeWidth={2.25} aria-hidden="true" />
                    </div>
                    <span className="text-5xl font-black text-white/10 group-hover:text-brand/40 transition-colors tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="tilt-title text-2xl md:text-3xl font-black tracking-tight text-white mt-10 leading-tight">
                    {title}
                  </h3>
                </TiltCard>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </div>

      {/* Partners */}
      <AnimatedElement animation="fade-in" delay={300}>
        <div className="bg-paper-deep py-20 md:py-28">
          <h2 className="section-title wrap mb-8">Συνεργασίες</h2>
          <p className="wrap md:pr-[30%] text-xl text-ink/75 mb-12 leading-relaxed">
            Είμαστε περήφανοι για τις συνεργασίες που έχουμε αναπτύξει με οργανισμούς που μοιράζονται το όραμά μας για θετικό κοινωνικό αντίκτυπο.
          </p>
          <LogoSlider />
        </div>
      </AnimatedElement>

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
