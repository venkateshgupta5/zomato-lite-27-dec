"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

  // So the user knows what they are reviewing.
  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setRestaurantName(data.name))
      .catch(() => {});
  }, [id]);

  // Frontend validation = kindness. The backend checks again anyway.
  const canSubmit = rating >= 1 && comment.trim().length > 0 && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurantId: Number(id),
        rating,
        comment,
      }),
    });

    if (res.ok) {
      router.push(`/restaurant/${id}`);
      return;
    }

    // Show exactly what the backend said — do not invent our own message.
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? "Something went wrong.");
    setSubmitting(false);
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-16">
      <p className="text-sm text-muted">Reviewing</p>
      <h1 className="text-2xl font-semibold tracking-tight">
        {restaurantName || "…"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-10 space-y-8">
        <div>
          <label className="block text-sm text-muted">Your rating</label>
          <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} star${star === 1 ? "" : "s"}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                className="text-4xl leading-none transition-colors"
              >
                <span
                  className={
                    (hover || rating) >= star ? "text-accent" : "text-border"
                  }
                >
                  ★
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="comment" className="block text-sm text-muted">
            Your comment
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            placeholder="How was it?"
            className="mt-2 w-full rounded-lg border border-border bg-card p-3 outline-none focus:border-accent"
          />
        </div>

        {error && <p className="text-sm text-accent">{error}</p>}

        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? "Submitting…" : "Submit review"}
        </button>
      </form>
    </main>
  );
}
