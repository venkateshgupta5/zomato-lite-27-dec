// Zomato's signature rating chip: a small coloured box with the score + a star.
// Colour follows the score, just like the real app.
function colorFor(rating: number) {
  if (rating >= 4) return "bg-rating";
  if (rating >= 3) return "bg-rating-mid";
  return "bg-rating-low";
}

export default function RatingBadge({
  rating,
  size = "md",
}: {
  rating: number;
  size?: "sm" | "md" | "lg";
}) {
  const pad =
    size === "lg"
      ? "px-2.5 py-1 text-base gap-1"
      : size === "sm"
      ? "px-1.5 py-0.5 text-xs gap-0.5"
      : "px-2 py-1 text-sm gap-1";

  return (
    <span
      className={`inline-flex items-center rounded-md font-bold text-white ${colorFor(
        rating,
      )} ${pad}`}
    >
      {rating.toFixed(1)}
      <span className="leading-none">★</span>
    </span>
  );
}
