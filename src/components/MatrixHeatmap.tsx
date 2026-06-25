import { Product, UserProfile, UserRating } from "../types";
import { getUserRatingsVector, calculateCosineSimilarity } from "../utils/recommender";
import { Star, ArrowRight, Table, Sparkles } from "lucide-react";

interface MatrixHeatmapProps {
  products: Product[];
  users: UserProfile[];
  ratings: UserRating[];
  selectedUserId: string;
  collaborativeRecs: { productId: string; score: number }[];
  svdRecs: { productId: string; score: number }[];
}

export default function MatrixHeatmap({
  products,
  users,
  ratings,
  selectedUserId,
  collaborativeRecs,
  svdRecs
}: MatrixHeatmapProps) {
  // Helper to get rating or predicted rating
  const getCellRating = (uId: string, pId: string) => {
    const existing = ratings.find(r => r.userId === uId && r.productId === pId);
    if (existing) {
      return { val: existing.rating, type: "actual" as const };
    }
    
    // If it's the selected user, we can show the predicted rating!
    if (uId === selectedUserId) {
      const colMatch = collaborativeRecs.find(cr => cr.productId === pId);
      const svdMatch = svdRecs.find(sr => sr.productId === pId);
      
      if (svdMatch) {
        return { val: svdMatch.score, type: "svd-pred" as const };
      } else if (colMatch) {
        return { val: colMatch.score, type: "cf-pred" as const };
      }
    }
    
    return null;
  };

  // Get color for rating cell
  const getCellBgClass = (ratingObj: { val: number; type: "actual" | "svd-pred" | "cf-pred" } | null) => {
    if (!ratingObj) return "bg-slate-50 border-slate-100 text-slate-300";
    
    const { val, type } = ratingObj;
    
    if (type === "actual") {
      if (val >= 4.5) return "bg-emerald-600 text-white border-emerald-700 font-bold";
      if (val >= 4) return "bg-emerald-500 text-white border-emerald-600 font-bold";
      if (val >= 3) return "bg-amber-100 text-amber-900 border-amber-200 font-medium";
      if (val >= 2) return "bg-orange-150 text-orange-950 border-orange-200";
      return "bg-red-100 text-red-950 border-red-200";
    } else {
      // Faint predicted outlines
      if (val >= 4.0) return "bg-purple-50 text-purple-700 border-purple-200 border-dashed animate-pulse font-medium";
      if (val >= 3.0) return "bg-slate-100/80 text-slate-600 border-slate-200 border-dashed font-medium";
      return "bg-slate-100/50 text-slate-400 border-slate-200/50 border-dashed";
    }
  };

  // Calculate current user's similarity with everyone
  const targetVec = getUserRatingsVector(selectedUserId, ratings, products);
  const similarityScores = users.map(u => {
    const otherVec = getUserRatingsVector(u.id, ratings, products);
    const score = calculateCosineSimilarity(targetVec, otherVec);
    return {
      userId: u.id,
      name: u.name,
      avatar: u.avatar,
      score: u.id === selectedUserId ? 1.0 : score
    };
  }).sort((a, b) => b.score - a.score);

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-300 p-5 shadow-md flex flex-col h-full">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="font-sans font-extrabold text-slate-900 text-base flex items-center gap-2">
            Interaction Matrix & Real-time Heatmap
          </h3>
          <p className="text-xs text-slate-600 font-medium">
            A real-time spreadsheet view of our sparse user-item matrix. Solid cells denote explicit reviews. Dashed cells show predicted scores.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] bg-emerald-50 border-2 border-emerald-200 text-emerald-700 px-3 py-1 rounded-md font-bold">
          <Table className="w-3.5 h-3.5" />
          Live Matrix State
        </div>
      </div>

      {/* Row explanations */}
      <div className="flex flex-wrap items-center gap-4 text-xs mb-4 bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-700 font-medium">
        <span className="font-semibold text-slate-700">Legend:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-emerald-500 inline-block border border-emerald-600"></span>
          <span>Explicit Good (4-5★)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-amber-100 inline-block border border-amber-200"></span>
          <span>Explicit Neutral (3★)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-red-150 inline-block border border-red-200 bg-red-100"></span>
          <span>Explicit Negative (1-2★)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-purple-50 inline-block border-2 border-purple-200 border-dashed"></span>
          <span className="text-purple-700 font-medium">Recommender Prediction (★)</span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-100">
              <th className="p-3.5 text-xs font-bold text-slate-700 sticky left-0 bg-slate-100/90 z-10 w-44">
                User Persona
              </th>
              {products.map(p => (
                <th key={p.id} className="p-3 text-center text-[10px] font-bold text-slate-600 tracking-tight min-w-28 uppercase max-w-32">
                  <span className="line-clamp-2 block" title={p.name}>
                    {p.name.replace(" ANC Headphones", "").replace(" Mechanical Keyboard", "").replace(" Ultra Short Throw Projector", "")}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => {
              const isSelected = u.id === selectedUserId;
              return (
                <tr 
                  key={u.id} 
                  className={`border-b border-slate-50 transition-colors ${
                    isSelected ? "bg-purple-50/20 hover:bg-purple-50/30" : "hover:bg-slate-50/50"
                  }`}
                >
                  <td className={`p-3 text-xs font-semibold sticky left-0 z-10 border-r border-slate-100 flex items-center gap-1.5 ${
                    isSelected ? "bg-purple-50/90 text-purple-900 border-r-2 border-r-purple-300" : "bg-white text-slate-700"
                  }`}>
                    <span className="text-base">{u.avatar}</span>
                    <div className="flex flex-col">
                      <span className="truncate">{u.name}</span>
                      <span className="text-[9px] text-slate-400 font-normal leading-none">{u.persona.split(" ")[0]}</span>
                    </div>
                    {isSelected && (
                      <span className="ml-auto text-[9px] bg-purple-100 text-purple-700 px-1 py-0.5 rounded-sm font-bold uppercase tracking-wider">
                        Active
                      </span>
                    )}
                  </td>
                  {products.map(p => {
                    const cellObj = getCellRating(u.id, p.id);
                    return (
                      <td 
                        key={p.id} 
                        className={`p-3 text-center text-xs border-r border-slate-50 transition-all ${getCellBgClass(cellObj)}`}
                      >
                        {cellObj ? (
                          <div className="flex items-center justify-center gap-1">
                            <span>{cellObj.val.toFixed(cellObj.type === "actual" ? 0 : 1)}</span>
                            <Star className={`w-3 h-3 ${cellObj.type === "actual" ? "fill-current" : "fill-none text-purple-600"}`} />
                          </div>
                        ) : (
                          <span className="text-slate-300 font-mono">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Selected User Similarity Ratings */}
      <div className="mt-5 border-t-2 border-slate-200 pt-4">
        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          Cosine Similarity Index for Selected User ({users.find(u => u.id === selectedUserId)?.name})
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {similarityScores.map(score => {
            const isSelf = score.userId === selectedUserId;
            return (
              <div 
                key={score.userId} 
                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                  isSelf 
                    ? "bg-indigo-600 border-indigo-700 text-white font-bold" 
                    : score.score > 0.5 
                      ? "bg-blue-50 border-blue-300 text-blue-900" 
                      : score.score > 0 
                        ? "bg-slate-50 border-slate-300 text-slate-800 font-medium" 
                        : "bg-red-50 border-red-200 text-slate-600"
                }`}
              >
                <div className="text-base mb-0.5">{score.avatar}</div>
                <p className="text-[10px] font-bold truncate leading-snug">{score.name}</p>
                <p className={`text-[11px] font-mono mt-1 ${isSelf ? "text-purple-200" : score.score > 0.5 ? "text-blue-700" : "text-slate-500"}`}>
                  {isSelf ? "Target" : `${(score.score * 100).toFixed(1)}% Sim`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
