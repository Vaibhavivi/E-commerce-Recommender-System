import { useState } from "react";
import { Product } from "../types";
import { Star, Heart, Tag, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface ProductCardProps {
  product: Product;
  userRating: number;
  onRate: (rating: number) => void;
  matchReason?: {
    score: number;
    explanation: string;
    algorithm: "Collaborative" | "SVD" | "NLP_Content" | "Gemini_Hybrid";
    keywords?: string[];
  } | null;
  key?: any;
}

export default function ProductCard({ product, userRating, onRate, matchReason }: ProductCardProps) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  // Map algorithm names to stylized badges
  const getAlgoBadge = (algo: string) => {
    switch (algo) {
      case "Gemini_Hybrid":
        return {
          bg: "bg-purple-50 text-purple-700 border-purple-200",
          icon: <Sparkles className="w-3.5 h-3.5 mr-1" />,
          label: "Gemini Hybrid AI"
        };
      case "Collaborative":
        return {
          bg: "bg-blue-50 text-blue-700 border-blue-200",
          icon: <Star className="w-3.5 h-3.5 mr-1" />,
          label: "Collaborative Filtering"
        };
      case "SVD":
        return {
          bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
          icon: <Sparkles className="w-3.5 h-3.5 mr-1" />, // Wait, keep icon standard
          label: "Matrix SVD"
        };
      case "NLP_Content":
        return {
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: <Tag className="w-3.5 h-3.5 mr-1" />,
          label: "NLP Content Match"
        };
      default:
        return null;
    }
  };

  const badge = matchReason ? getAlgoBadge(matchReason.algorithm) : null;

  // Dynamic top accent border color based on category
  const getCategoryBorderColor = (cat: string) => {
    switch (cat) {
      case "Tech": return "border-t-4 border-t-purple-600";
      case "Outdoors": return "border-t-4 border-t-emerald-600";
      case "Home & Kitchen": return "border-t-4 border-t-amber-500";
      case "Fashion": return "border-t-4 border-t-pink-500";
      case "Books": return "border-t-4 border-t-sky-500";
      default: return "border-t-4 border-t-indigo-600";
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      id={`product-card-${product.id}`}
      className={`group relative flex flex-col bg-white rounded-2xl border-2 transition-all duration-300 overflow-hidden ${getCategoryBorderColor(product.category)} ${
        matchReason
          ? "border-purple-500/80 shadow-md ring-4 ring-purple-100"
          : "border-slate-200/80 hover:border-indigo-400 hover:shadow-xl shadow-sm"
      }`}
    >
      {/* Product Image */}
      <div className="relative h-44 overflow-hidden bg-slate-50">
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-semibold text-slate-800 shadow-xs border border-slate-100">
          {product.category}
        </div>
        <div className="absolute top-3 right-3 bg-indigo-900 px-3 py-1 rounded-full text-xs font-extrabold text-white shadow-md border border-indigo-500">
          ₹{product.price.toLocaleString('en-IN')}
        </div>

        {matchReason && (
          <div className="absolute inset-0 bg-gradient-to-t from-purple-950/70 via-purple-900/20 to-transparent flex items-end p-3">
            <span className="text-white font-semibold text-sm drop-shadow-sm flex items-center">
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse mr-1.5" />
              Recommendation Match
            </span>
          </div>
        )}
      </div>

      {/* Product Body */}
      <div className="flex-1 flex flex-col p-4.5">
        <h3 className="font-sans font-semibold text-slate-800 text-base leading-snug mb-1 group-hover:text-purple-700 transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-slate-500 line-clamp-2.5 mb-3 flex-1">
          {product.description}
        </p>

        {/* Display tags */}
        <div className="flex flex-wrap gap-1 mb-4">
          {product.tags.map((tag, i) => (
            <span
              key={i}
              className="text-[10px] font-mono px-2 py-0.5 bg-slate-50 text-slate-600 rounded-md border border-slate-100"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Recommendation context badge / Explanation */}
        {matchReason && (
          <div className="mb-4 bg-purple-50/50 rounded-xl p-2.5 border border-purple-100 text-xs">
            {badge && (
              <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${badge.bg} mb-1.5`}>
                {badge.icon}
                {badge.label} (Score: {matchReason.score >= 10 ? `${matchReason.score.toFixed(0)}%` : `${matchReason.score.toFixed(1)}★`})
              </div>
            )}
            <p className="text-purple-900 font-medium leading-relaxed italic">
              "{matchReason.explanation}"
            </p>
            {matchReason.keywords && matchReason.keywords.length > 0 && (
              <div className="mt-1.5 flex items-center gap-1">
                <span className="text-[10px] text-purple-600 font-semibold uppercase tracking-wider">Matching tags:</span>
                {matchReason.keywords.map((kw, i) => (
                  <span key={i} className="text-[9px] bg-white px-1.5 py-0.5 rounded-sm border border-purple-200 text-purple-800 font-medium">
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive Ratings Row */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">Your Rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => onRate(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(null)}
                  className="p-0.5 rounded-sm transition-transform active:scale-125 focus:outline-hidden"
                >
                  <Star
                    className={`w-4.5 h-4.5 transition-colors ${
                      star <= (hoveredStar ?? userRating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300 hover:text-amber-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {userRating > 0 && (
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100">
                {userRating} ★
              </span>
            )}
            <button
              onClick={() => onRate(5)}
              className={`p-1.5 rounded-full border transition-all ${
                userRating === 5
                  ? "bg-red-50 border-red-200 text-red-500"
                  : "bg-slate-50 border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50"
              }`}
              title="Love it"
            >
              <Heart className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
