"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, ShoppingCart, Heart, BookOpen, Star, Send } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useToastStore } from "@/components/toaster";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function BookDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { addItem } = useCartStore();
  const { addToast } = useToastStore();
  const queryClient = useQueryClient();

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const { data: book, isLoading, error } = useQuery({
    queryKey: ["book", id],
    queryFn: async () => {
      const res = await api.get(`/books/${id}`);
      return res.data;
    }
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const res = await api.get(`/books/${id}/reviews`);
      return res.data;
    },
    enabled: !!id,
  });

  const reviewMutation = useMutation({
    mutationFn: async (data: { rating: number; comment: string }) => {
      const res = await api.post(`/books/${id}/reviews`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", id] });
      queryClient.invalidateQueries({ queryKey: ["book", id] });
      setReviewComment("");
      setReviewRating(5);
      addToast({ type: "success", message: "Review submitted!" });
    },
    onError: (err: any) => {
      addToast({ type: "error", message: err?.response?.data?.detail || "Failed to submit review" });
    },
  });

  const handleAddToCart = async () => {
    if (!user) {
      addToast({ type: "info", message: "Please log in to add items to your cart" });
      router.push("/login");
      return;
    }
    const success = await addItem(Number(id));
    if (success) {
      addToast({ type: "success", message: `"${book.title}" added to cart!` });
    } else {
      addToast({ type: "error", message: "Failed to add to cart" });
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) {
      addToast({ type: "info", message: "Please log in to use your wishlist" });
      router.push("/login");
      return;
    }
    try {
      await api.post(`/wishlist/${id}`);
      addToast({ type: "success", message: "Added to wishlist!" });
    } catch {
      addToast({ type: "error", message: "Failed to add to wishlist" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Book not found</h2>
        <Button onClick={() => router.back()} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4 md:px-6 mx-auto">
      <Link href="/books" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to books
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Image Column */}
        <div className="w-full flex justify-center md:justify-end">
          <div className="w-full max-w-md aspect-[2/3] bg-slate-100 rounded-xl overflow-hidden shadow-2xl relative">
            {book.cover_image ? (
              <img 
                src={book.cover_image} 
                alt={book.title} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
                <BookOpen className="h-24 w-24 text-slate-400" />
              </div>
            )}
          </div>
        </div>

        {/* Details Column */}
        <div className="flex flex-col">
          <div className="mb-2">
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold tracking-wide uppercase">
              {book.category?.name || "Uncategorized"}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-2">
            {book.title}
          </h1>
          <p className="text-xl text-slate-500 mb-6 font-medium">By {book.author}</p>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center text-amber-500">
              <Star className="h-5 w-5 fill-current" />
              <span className="ml-1 font-bold">{book.rating ? book.rating.toFixed(1) : "New"}</span>
              <span className="ml-1 text-sm text-slate-400">({reviews.length} review{reviews.length !== 1 ? "s" : ""})</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
            <span className="text-emerald-600 font-bold text-3xl">${book.price.toFixed(2)}</span>
            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
            <span className={`font-medium ${book.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
              {book.stock > 0 ? `${book.stock} in Stock` : "Out of Stock"}
            </span>
          </div>

          <div className="prose prose-slate max-w-none mb-8">
            <h3 className="text-lg font-semibold mb-2 text-slate-900">Description</h3>
            <p className="text-slate-600 leading-relaxed">
              {book.description || "No description available for this book."}
            </p>
          </div>

          <div className="mt-auto flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-200">
            <Button 
              size="lg" 
              className="flex-1 h-14 text-lg bg-slate-900 hover:bg-slate-800 text-white"
              disabled={book.stock === 0}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {book.stock > 0 ? "Add to Cart" : "Out of Stock"}
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 w-full sm:w-auto px-8"
              onClick={handleAddToWishlist}
            >
              <Heart className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── Reviews Section ──────────────────────────────────────── */}
      <div className="mt-16 border-t border-slate-200 pt-12">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-8">
          Customer Reviews ({reviews.length})
        </h2>

        {/* Write a review */}
        {user && (
          <div className="mb-10 p-6 bg-white rounded-xl border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4">Write a Review</h3>
            <div className="flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      star <= reviewRating
                        ? "text-amber-400 fill-current"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-slate-500">{reviewRating}/5</span>
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your thoughts about this book..."
              className="w-full h-24 px-4 py-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              maxLength={2000}
            />
            <div className="flex justify-end mt-3">
              <Button
                onClick={() => reviewMutation.mutate({ rating: reviewRating, comment: reviewComment })}
                disabled={reviewMutation.isPending}
                className="bg-slate-900 hover:bg-slate-800 text-white"
              >
                {reviewMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Submit Review
              </Button>
            </div>
          </div>
        )}

        {/* Reviews list */}
        {reviews.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Star className="h-10 w-10 mx-auto mb-3 text-slate-300" />
            <p className="text-lg font-medium">No reviews yet</p>
            <p className="text-sm">Be the first to review this book!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <div key={review.id} className="p-5 bg-white rounded-xl border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-xs">
                      {review.user_name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{review.user_name}</p>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= review.rating ? "text-amber-400 fill-current" : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                {review.comment && (
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
