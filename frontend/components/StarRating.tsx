import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: number;
}

export function StarRating({ rating, reviewCount, size = 16 }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star;
          const half = !filled && rating >= star - 0.5;
          return (
            <Star
              key={star}
              size={size}
              style={{ color: "#FF9900" }}
              fill={filled ? "#FF9900" : half ? "#FF9900" : "transparent"}
              strokeWidth={1.5}
            />
          );
        })}
      </div>
      {reviewCount !== undefined && (
        <span className="text-sm text-blue-600 hover:text-orange-500 cursor-pointer">
          {reviewCount.toLocaleString()}
        </span>
      )}
    </div>
  );
}
