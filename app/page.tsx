import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-24">
      <h1 className="text-2xl font-semibold tracking-tight">Zomato Lite</h1>
      <p className="mt-3 text-muted">
        A small app with one restaurant, its reviews, and nothing else.
      </p>
      <Link
        href="/restaurant/1"
        className="mt-8 inline-block text-accent underline underline-offset-4"
      >
        See Ludhiana Burrito →
      </Link>
    </main>
  );
}
