import Link from "next/link";
import TopBar from "@/app/components/TopBar";
import RatingBadge from "@/app/components/RatingBadge";

export default function Home() {
  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Restaurants near you
        </h1>
        <p className="mt-1 text-sm text-muted">Sector 32, Ludhiana</p>

        <Link
          href="/restaurant/1"
          className="mt-6 block overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-md"
        >
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-brand to-brand-dark">
            <span className="text-5xl font-extrabold text-white/90">🌯</span>
          </div>
          <div className="flex items-start justify-between gap-3 p-4">
            <div>
              <h2 className="text-lg font-bold">Ludhiana Burrito</h2>
              <p className="text-sm text-muted">Indian · Sector 32</p>
            </div>
            <RatingBadge rating={4.3} />
          </div>
        </Link>
      </main>
    </>
  );
}
