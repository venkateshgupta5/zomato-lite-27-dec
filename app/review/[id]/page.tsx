"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TopBar from "@/app/components/TopBar";

const LABELS = ["", "Terrible", "Bad", "Okay", "Good", "Loved it"];

export default function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [restaurantName, setRestaurantName] = useState<string>("");
  const [rating, setRating] = useState<number>(0);
  const [hover, setHover] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setRestaurantName(data.name))
      .catch(() => {});
  }, [id]);

  const canSubmit = rating >= 1 && comment.trim().length > 0 && !submitting;
  const active = hover || rating;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restaurantId: Number(id), rating, comment }),
    });

    if (res.ok) {
      router.push(`/restaurant/${id}`);
      return;
    }

    // Show exactly what the backend said.
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? "Something went wrong.");
    setSubmitting(false);
  }

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-lg px-5 py-8">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h1 className="text-xl font-extrabold tracking-tight">
            Rate your experience
          </h1>
          <p className="mt-1 text-sm text-muted">
            {restaurantName || "…"} · Sector 32
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* Star picker */}
            <div>
              <div
                className="flex gap-2"
                onMouseLeave={() => setHover(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHover(star)}
                    className="text-4xl leading-none transition-transform hover:scale-110"
                  >
                    <span
                      className={active >= star ? "text-star" : "text-star-empty"}
                    >
                      ★
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-2 h-5 text-sm font-semibold text-brand">
                {LABELS[active] ?? ""}
              </p>
            </div>

            {/* Comment */}
            <div>
              <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Tell others what you liked, or didn't…"
                className="w-full resize-none rounded-xl border border-border bg-section p-3.5 text-[15px] outline-none transition-colors focus:border-brand focus:bg-card"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-brand/10 px-3 py-2 text-sm font-medium text-brand">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full rounded-xl bg-brand py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? "Posting…" : "Post Review"}
            </button>
          </form>
        </div>

        <button
          type="button"
          onClick={() => router.push(`/restaurant/${id}`)}
          className="mt-4 w-full text-center text-sm text-muted hover:text-ink"
        >
          ← Back to {restaurantName || "restaurant"}
        </button>
      </main>
    </>
  );
}
