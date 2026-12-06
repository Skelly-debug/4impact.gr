import WhoWeAreClient from "./WhoWeAreClient";
import { listPartners } from "@/lib/partners-db";

export const metadata = {
  title: "Σχετικά με εμάς",
};

// Rebuilt at most hourly; saving in the admin Partners tab refreshes it at once.
export const revalidate = 3600;

export default async function Home() {
  const partners = await listPartners();
  return <WhoWeAreClient partners={partners} />;
}
