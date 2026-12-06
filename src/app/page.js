import HomeClient from "./home/HomeClient";
import { listPartners } from "@/lib/partners-db";

export const metadata = {
  title: { absolute: "4Impact Communications | Στρατηγική επικοινωνία" },
};

// Rebuilt at most hourly; saving in the admin Partners tab refreshes it at once.
export const revalidate = 3600;

export default async function Home() {
  const partners = await listPartners();
  return <HomeClient partners={partners} />;
}
