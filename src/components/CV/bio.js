"use client";

import { useState } from "react";
import Image from "next/image";
import "@/components/About/about.css";

const COLLABORATIONS = [
  "WWF Ελλάς",
  "Vodafone",
  "ΑΒ Βασιλόπουλος",
  "Ίδρυμα Μποδοσάκη",
  "Ίδρυμα Καπετάν Βασίλη και Κάρμεν Κωνσταντακόπουλου",
  "Παιδικά Χωριά SOS",
];

export default function Bio() {
  const [open, setOpen] = useState(false);

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_1fr] gap-10 lg:gap-16 mb-8">
      <div className="lg:sticky lg:top-28 self-start">
        <div className="relative w-56 sm:w-72 lg:w-full aspect-[4/5] mb-10">
          <Image
            src="/images/selfie_gia_aboutus.jpg"
            alt="Ιάσονας Κάντας"
            fill
            sizes="(min-width: 1024px) 340px, 288px"
            className="object-cover bio-portrait"
          />
        </div>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight text-ink mb-2">
          Ιάσονας Κάντας
        </h2>
        <p className="text-brand-deep text-lg md:text-xl font-bold">
          Communication Strategist – 4Impact Communications Founder
        </p>
      </div>

      <div className="text-ink/80 leading-relaxed text-lg md:text-xl">
        <p className="text-xl md:text-2xl text-ink/90 leading-snug mb-8">
          Ο Ιάσονας Κάντας είναι ένας δυναμικός επαγγελματίας στον τομέα της
          επικοινωνίας και του marketing, με σημαντική εμπειρία στη στρατηγική
          επικοινωνία, την ενδυνάμωση της εταιρικής εικόνας και την ουσιαστική
          σύνδεση με τα κοινά, έχοντας πάντα ως βασικό του γνώμονα τη μεγιστοποίηση του Impact.
        </p>

        <ul className="flex flex-wrap gap-2 mb-10">
          {COLLABORATIONS.map((name) => (
            <li
              key={name}
              className="border border-ink/20 bg-white px-3 py-1.5 text-sm font-bold text-ink/80"
            >
              {name}
            </li>
          ))}
        </ul>

        <blockquote className="border-l-8 border-brand pl-6 md:pl-10 py-1 mb-10 text-2xl md:text-3xl font-black tracking-tight text-ink leading-tight">
          Με πάθος για την επικοινωνία που φέρνει πραγματική αλλαγή, πίστη στη
          δύναμη των αυθεντικών ιστοριών και της συνδιαμόρφωσης και εξειδίκευση
          στις στρατηγικές επικοινωνίας, επιμένει να σχεδιάζει και να υλοποιεί
          δράσεις που εμπνέουν, κινητοποιούν και φέρνουν πραγματικό Impact.
        </blockquote>

        <div className={`bio-more ${open ? "open" : ""}`}>
          <div>
            <div className="space-y-6 pb-2">
                <p>
                  Ως πρώην Head of Communication and Engagement Dpt στο{" "}
                  <span className="font-bold">WWF Ελλάς</span>, σχεδίασε και
                  υλοποίησε, με την ομάδα του, σειρά δράσεων ευαισθητοποίησης και
                  συμμετοχής, ενισχύοντας την αναγνωρισιμότητα του οργανισμού και
                  αυξάνοντας την αλληλεπίδραση με το κοινό σε κρίσιμα περιβαλλοντικά
                  ζητήματα.
                </p>
                <p>
                  Παράλληλα είχε την ευκαιρία να συνεργαστεί με άλλους οργανισμούς σε
                  εθνικό και διεθνές επίπεδο, καθώς και να συν-σχεδιάσει προγράμματα με
                  μεγάλες εταιρείες όπως η{" "}
                  <span className="font-bold">Vodafone</span> και η{" "}
                  <span className="font-bold">ΑΒ Βασιλόπουλος</span>.
                </p>
                <p>
                  Επιπλέον, έχει αναπτύξει στρατηγικές επικοινωνίας για ευρωπαϊκά
                  προγράμματα, όπως το LIFE, και διαθέτει εκτενή εμπειρία στη
                  δημοσιογραφία σε όλες τις μορφές της και στη διαχείριση γραφείων
                  τύπου, με εις βάθος γνώση του «μιντιακού τοπίου» και ένα διαρκώς
                  αναπτυσσόμενο δίκτυο επαφών από τον δημοσιογραφικό χώρο. Μεγάλη του
                  αγάπη παραμένει το visual storytelling και η παραγωγή πρωτότυπου
                  περιεχομένου.
                </p>
                <p>
                  Τα τελευταία τρία χρόνια, έχει τη χαρά να είναι μέντορας σε πεδία
                  branding, επικοινωνίας και στρατηγικής μέσω του "Social Dynamo" του{" "}
                  <span className="font-bold">Ιδρύματος Μποδοσάκη</span>,
                  υποστηρίζοντας μικρές και ανερχόμενες οργανώσεις της Κοινωνίας των
                  Πολιτών.
                </p>
                <p>
                  Έχει επίσης συνεργαστεί με{" "}
                  <span className="font-bold">
                  το Ίδρυμα Καπετάν Βασίλη και Κάρμεν Κωνσταντακόπουλου{" "}
                  </span>
                  για τον σχεδιασμό στρατηγικής επικοινωνίας και με τα{" "}
                  <span className="font-bold">Παιδικά Χωριά SOS</span>
                  στη διαχείριση των ΜΜΕ και τη συμβουλευτική επικοινωνίας.
                </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="btn btn-ink mt-8"
        >
          {open ? "Λιγότερα" : "Διαβάστε περισσότερα"}
        </button>
      </div>
    </div>
  );
}
