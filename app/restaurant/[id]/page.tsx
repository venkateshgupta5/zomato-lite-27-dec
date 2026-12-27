"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5`} className="text-accent">
      {"★".repeat(rating)}
      <span className="text-border">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function formatDate(iso: string) {
  // Display only — formatting a date is not "maths" on the data.
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<RestaurantData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load this restaurant.");
        return res.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-24">
        <p className="text-muted">{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-24">
        <p className="text-muted">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-16">
      {/* Name, with cuisine + area underneath */}
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {data.cuisine} · {data.area}
        </p>
      </header>

      {/* The average rating, large — the biggest thing on the page.
          The backend handed us 4.3; we print 4.3. No calculation here. */}
      <section className="mt-10 flex items-baseline gap-3">
        {data.averageRating === null ? (
          <span className="text-muted">No ratings yet</span>
        ) : (
          <>
            <span className="text-6xl font-semibold tracking-tight">
              {data.averageRating}
            </span>
            <span className="text-sm text-muted">
              {data.totalReviews} review{data.totalReviews === 1 ? "" : "s"}
            </span>
          </>
        )}
      </section>

      {data.totalReviews === 0 ? (
        /* Empty state that invites the first review */
        <section className="mt-12 rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-muted">No reviews yet. Be the first.</p>
          <Link
            href={`/review/${id}`}
            className="mt-4 inline-block text-accent underline underline-offset-4"
          >
            Write a review →
          </Link>
        </section>
      ) : (
        <>
          {/* Latest review — visually highlighted, sits apart from the rest */}
          {data.latestReview && (
            <section className="mt-10 rounded-xl border border-accent/30 bg-card p-5 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-accent">
                Latest review
              </p>
              <div className="mt-2 flex items-center justify-between">
                <Stars rating={data.latestReview.rating} />
                <span className="text-xs text-muted">
                  {formatDate(data.latestReview.createdAt)}
                </span>
              </div>
              <p className="mt-2">{data.latestReview.comment}</p>
            </section>
          )}

          {/* Older reviews — a plain list */}
          {data.reviews.length > 0 && (
            <section className="mt-8 space-y-4">
              {data.reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-b border-border pb-4 last:border-0"
                >
                  <div className="flex items-center justify-between">
                    <Stars rating={review.rating} />
                    <span className="text-xs text-muted">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{review.comment}</p>
                </div>
              ))}
            </section>
          )}

          <Link
            href={`/review/${id}`}
            className="mt-10 inline-block text-accent underline underline-offset-4"
          >
            Write a review →
          </Link>
        </>
      )}
    </main>
  );
}
