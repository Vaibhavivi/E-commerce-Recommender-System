import React, { useState, useEffect, useMemo, FormEvent } from "react";
import { PRODUCTS, USER_PROFILES, INITIAL_RATINGS } from "./data";
import { runCollaborativeFiltering, trainSVD, runContentBasedNLP } from "./utils/recommender";
import { UserRating, RecommendationResult, LatentFactor } from "./types";
import ProductCard from "./components/ProductCard";
import LatentSpaceChart from "./components/LatentSpaceChart";
import MatrixHeatmap from "./components/MatrixHeatmap";
import MathExplainer from "./components/MathExplainer";
import { 
  Compass, 
  Layers, 
  Cpu, 
  Brain, 
  Sparkles, 
  RefreshCw, 
  Table, 
  HelpCircle, 
  ArrowRight, 
  TrendingUp, 
  BookOpen, 
  User,
  Star,
  PlusCircle,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // --- CORE STATE ---
  const [ratings, setRatings] = useState<UserRating[]>(INITIAL_RATINGS);
  const [selectedUserId, setSelectedUserId] = useState<string>("user-1");
  const [activeTab, setActiveTab] = useState<"recommendations" | "latent" | "heatmap" | "explainer">("recommendations");
  const [activeAlgoFilter, setActiveAlgoFilter] = useState<"All" | "Collaborative" | "SVD" | "NLP_Content" | "Gemini_Hybrid">("All");

  // --- GEMINI HYBRID STATE ---
  const [hybridRecs, setHybridRecs] = useState<any[]>([]);
  const [isLoadingHybrid, setIsLoadingHybrid] = useState<boolean>(false);
  const [isUsingFallback, setIsUsingFallback] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // --- CUSTOM SIMULATION RATING STATE ---
  const [newCustomProduct, setNewCustomProduct] = useState<string>(PRODUCTS[0].id);
  const [newCustomRating, setNewCustomRating] = useState<number>(5);

  // Retrieve selected user profile
  const selectedUser = useMemo(() => {
    return USER_PROFILES.find(u => u.id === selectedUserId)!;
  }, [selectedUserId]);

  // ==========================================
  // RUN MATHEMATICAL ALGORITHMS LIVE
  // ==========================================
  
  // 1. Collaborative Filtering
  const cfResult = useMemo(() => {
    return runCollaborativeFiltering(selectedUserId, ratings, PRODUCTS, USER_PROFILES);
  }, [selectedUserId, ratings]);

  // 2. SVD Matrix Factorization
  const svdResult = useMemo(() => {
    // Retrain model on active matrix state (100 iterations)
    return trainSVD(ratings, PRODUCTS, USER_PROFILES, 100, 2);
  }, [ratings]);

  const svdRecsForUser = useMemo(() => {
    return svdResult.recommendations[selectedUserId] || [];
  }, [svdResult, selectedUserId]);

  // 3. Content-Based NLP Matcher
  const nlpRecs = useMemo(() => {
    return runContentBasedNLP(selectedUserId, ratings, PRODUCTS);
  }, [selectedUserId, ratings]);

  // ==========================================
  // API CALL: FETCH GEMINI HYBRID RECS
  // ==========================================
  const fetchGeminiHybridRecs = async (userId: string, currentRatings: UserRating[]) => {
    setIsLoadingHybrid(true);
    setIsUsingFallback(false);
    setErrorMsg(null);

    const userRatings = currentRatings.filter(r => r.userId === userId);
    
    // Map rated product details to send as descriptive NLP context
    const userHistory = userRatings.map(ur => {
      const prod = PRODUCTS.find(p => p.id === ur.productId);
      return {
        productId: ur.productId,
        productName: prod?.name || "Unknown Product",
        category: prod?.category,
        description: prod?.description,
        tags: prod?.tags,
        rating: ur.rating
      };
    });

    try {
      const response = await fetch("/api/recommendations/hybrid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userHistory,
          products: PRODUCTS,
          userProfileName: selectedUser.name,
          userPersona: selectedUser.persona
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status code: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.isFallback) {
        setIsUsingFallback(true);
      }
      setHybridRecs(data.recommendations || []);
    } catch (err: any) {
      console.error("Failed to fetch hybrid recommendations:", err);
      setErrorMsg(err.message || "Unknown API communication error");
      // Fallback to local rule-based Content matching
      setHybridRecs(nlpRecs.map(rec => ({
        productId: rec.productId,
        confidence: rec.score * 18, // approximate percentage
        explanation: `Fallback content recommendation due to connection error. ${rec.explanation}`,
        matchingKeywords: rec.matchingKeywords || []
      })));
      setIsUsingFallback(true);
    } finally {
      setIsLoadingHybrid(false);
    }
  };

  // Trigger Gemini API when selected user or ratings change
  useEffect(() => {
    fetchGeminiHybridRecs(selectedUserId, ratings);
  }, [selectedUserId]);

  // Handle a user manual rating interaction
  const handleRateProduct = (productId: string, ratingValue: number) => {
    // Check if rating exists
    const existingIndex = ratings.findIndex(
      r => r.userId === selectedUserId && r.productId === productId
    );

    let updatedRatings = [...ratings];
    if (existingIndex > -1) {
      updatedRatings[existingIndex] = {
        ...updatedRatings[existingIndex],
        rating: ratingValue,
        timestamp: new Date().toISOString()
      };
    } else {
      updatedRatings.push({
        userId: selectedUserId,
        productId,
        rating: ratingValue,
        timestamp: new Date().toISOString()
      });
    }

    setRatings(updatedRatings);
    // Silent refetch hybrid to avoid flickering unless user wants to update AI
  };

  // Reset ratings to initial seed values
  const handleResetSimulator = () => {
    setRatings(INITIAL_RATINGS);
    fetchGeminiHybridRecs(selectedUserId, INITIAL_RATINGS);
  };

  // Handle manual submission of a custom rating
  const handleAddCustomRating = (e: FormEvent) => {
    e.preventDefault();
    handleRateProduct(newCustomProduct, newCustomRating);
  };

  // ==========================================
  // DYNAMIC RATING/RECOMMENDATION ALIGNMENT
  // ==========================================

  // Map recommendations per algorithm to help display highlights
  const recommendationsByAlgo = useMemo(() => {
    const cfMapped: RecommendationResult[] = cfResult.recommendations.map(r => ({
      ...r,
      score: r.score,
      algorithm: "Collaborative"
    }));

    const svdMapped: RecommendationResult[] = svdRecsForUser.map(r => ({
      ...r,
      score: r.score,
      algorithm: "SVD"
    }));

    const nlpMapped: RecommendationResult[] = nlpRecs.map(r => ({
      ...r,
      score: r.score,
      algorithm: "NLP_Content"
    }));

    const geminiMapped: RecommendationResult[] = hybridRecs.map(r => ({
      productId: r.productId,
      score: r.confidence, // score is confidence percentage
      algorithm: "Gemini_Hybrid",
      explanation: r.explanation,
      matchingKeywords: r.matchingKeywords
    }));

    return {
      Collaborative: cfMapped,
      SVD: svdMapped,
      NLP_Content: nlpMapped,
      Gemini_Hybrid: geminiMapped
    };
  }, [cfResult, svdRecsForUser, nlpRecs, hybridRecs]);

  // Find if a specific product is recommended under the active filtering
  const getProductRecommendationContext = (productId: string) => {
    // 1. If filtering to a specific algorithm, check that first
    if (activeAlgoFilter !== "All") {
      const match = recommendationsByAlgo[activeAlgoFilter]?.find(r => r.productId === productId);
      return match ? match : null;
    }

    // 2. Otherwise search hierarchically to showcase recommendations (Gemini -> SVD -> Collaborative -> Content)
    const geminiMatch = recommendationsByAlgo.Gemini_Hybrid.find(r => r.productId === productId);
    if (geminiMatch) return geminiMatch;

    const svdMatch = recommendationsByAlgo.SVD.find(r => r.productId === productId);
    if (svdMatch) return svdMatch;

    const cfMatch = recommendationsByAlgo.Collaborative.find(r => r.productId === productId);
    if (cfMatch) return cfMatch;

    const nlpMatch = recommendationsByAlgo.NLP_Content.find(r => r.productId === productId);
    if (nlpMatch) return nlpMatch;

    return null;
  };

  // Filter and sort the overall catalog list
  const processedProducts = useMemo(() => {
    // Determine which product IDs are rated by the user
    const ratedProductIds = new Set(
      ratings.filter(r => r.userId === selectedUserId).map(r => r.productId)
    );

    let list = [...PRODUCTS];

    if (activeAlgoFilter !== "All") {
      // Show ONLY recommended items for this algorithm
      const recommendedIds = new Set(
        recommendationsByAlgo[activeAlgoFilter].map(r => r.productId)
      );
      list = list.filter(p => recommendedIds.has(p.id));
    } else {
      // Sort: Recommended items first, then rated, then remaining unrated
      list.sort((a, b) => {
        const aRec = getProductRecommendationContext(a.id) ? 1 : 0;
        const bRec = getProductRecommendationContext(b.id) ? 1 : 0;
        const aRated = ratedProductIds.has(a.id) ? 1 : 0;
        const bRated = ratedProductIds.has(b.id) ? 1 : 0;

        if (aRec !== bRec) return bRec - aRec; // recs on top
        if (aRated !== bRated) return aRated - bRated; // unrated over rated
        return 0;
      });
    }

    return list;
  }, [activeAlgoFilter, recommendationsByAlgo, ratings, selectedUserId]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900">
      
      {/* ── HEADER NAVIGATION ── */}
      <header className="bg-white border-b-4 border-b-amber-500 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-indigo-700 flex items-center justify-center text-white shadow-lg">
              <Compass className="w-5.5 h-5.5 animate-spin-slow" />
            </div>
            <div>
              <h1 className="font-sans font-extrabold text-slate-900 text-xl tracking-tight flex items-center gap-2">
                IndicRecs AI <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-bold border border-amber-200">₹ Rupee Engine V3.5</span>
              </h1>
              <p className="text-xs text-slate-600 font-semibold">Localized Personalization & Hybrid SVD Matrix Playground</p>
            </div>
          </div>

          {/* User Simulator Hub */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Customer:</span>
            <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-300 shadow-sm">
              {USER_PROFILES.map(user => {
                const isSelected = user.id === selectedUserId;
                return (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      isSelected 
                        ? "bg-indigo-600 text-white shadow-md scale-105" 
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                    }`}
                  >
                    <span className="text-base">{user.avatar}</span>
                    <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
            
            {/* Reset Button */}
            <button
              onClick={handleResetSimulator}
              className="p-2 bg-white rounded-xl border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition shadow-sm"
              title="Reset dataset to initial values"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* ── MAIN CONTENT GRID ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6.5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: ACTIVE USER CARD & CATALOG GRID (8 Columns) */}
        <section className="col-span-1 lg:col-span-7 flex flex-col gap-6">
          
          {/* Active User Bio Summary */}
          <div className="bg-white rounded-2xl border-2 border-slate-300 p-5 shadow-md relative overflow-hidden flex flex-col sm:flex-row gap-4 sm:items-center">
            <div className="absolute top-0 right-0 h-20 w-20 bg-gradient-to-br from-amber-200/50 to-indigo-200/20 rounded-bl-full pointer-events-none"></div>
            
            <div className="h-16 w-16 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-center justify-center text-4xl shadow-md">
              {selectedUser.avatar}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2 className="font-sans font-extrabold text-slate-900 text-lg">{selectedUser.name}</h2>
                <span className="text-[10px] uppercase font-black tracking-wider bg-indigo-50 border-2 border-indigo-200 text-indigo-700 px-3 py-0.5 rounded-md">
                  {selectedUser.persona}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-medium leading-relaxed mb-2.5">
                {selectedUser.bio}
              </p>
              <div className="flex flex-wrap gap-2.5 items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Affinities:</span>
                {selectedUser.preferredCategories.map((cat, i) => (
                  <span key={i} className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-md border-2 border-amber-200">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Catalog Operations Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border-2 border-slate-300 p-4.5 shadow-md">
            {/* Algorithm Filtering Row */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Filter Catalog:</span>
              <div className="flex flex-wrap gap-1.5">
                {(["All", "Collaborative", "SVD", "NLP_Content", "Gemini_Hybrid"] as const).map(algo => {
                  const isActive = activeAlgoFilter === algo;
                  return (
                    <button
                      key={algo}
                      onClick={() => setActiveAlgoFilter(algo)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${
                        isActive
                          ? "bg-indigo-600 border-indigo-700 text-white shadow-sm"
                          : "bg-slate-50 hover:bg-slate-200 border-slate-200 text-slate-700"
                      }`}
                    >
                      {algo === "All" ? "🛍️ Full Catalog" : algo === "Gemini_Hybrid" ? "✨ AI Recs" : `🤖 ${algo}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Rating Add Trigger */}
            <form onSubmit={handleAddCustomRating} className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 hidden md:inline">Quick Rate:</span>
              <select 
                value={newCustomProduct} 
                onChange={(e) => setNewCustomProduct(e.target.value)}
                className="text-xs font-bold bg-white border border-slate-300 rounded-lg p-1.5 text-slate-800 focus:outline-hidden"
              >
                {PRODUCTS.map(p => (
                  <option key={p.id} value={p.id}>{p.name.slice(0, 15)}...</option>
                ))}
              </select>
              <select 
                value={newCustomRating} 
                onChange={(e) => setNewCustomRating(Number(e.target.value))}
                className="text-xs font-black bg-white border border-slate-300 rounded-lg p-1.5 text-amber-600 focus:outline-hidden"
              >
                {[5, 4, 3, 2, 1].map(num => (
                  <option key={num} value={num}>{num} ★</option>
                ))}
              </select>
              <button 
                type="submit"
                className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-md active:scale-95"
                title="Inject Rating cell"
              >
                <PlusCircle className="w-5 h-5" />
              </button>
            </form>
          </div>

          {/* Interactive Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <AnimatePresence mode="popLayout">
              {processedProducts.length > 0 ? (
                processedProducts.map(product => {
                  const userRating = ratings.find(
                    r => r.userId === selectedUserId && r.productId === product.id
                  )?.rating || 0;
                  
                  const recContext = getProductRecommendationContext(product.id);

                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      userRating={userRating}
                      onRate={(val) => handleRateProduct(product.id, val)}
                      matchReason={recContext}
                    />
                  );
                })
              ) : (
                <div className="col-span-2 py-12 text-center bg-white rounded-2xl border border-slate-100">
                  <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-500">No matching recommendations found for this specific filter.</p>
                  <button 
                    onClick={() => setActiveAlgoFilter("All")}
                    className="mt-2.5 text-xs text-purple-600 hover:text-purple-700 font-bold underline"
                  >
                    Show full catalog
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>

        </section>

        {/* RIGHT COLUMN: RECON TAB LABELS & CHARTS (5 Columns) */}
        <section className="col-span-1 lg:col-span-5 flex flex-col gap-6">
          
          {/* TAB SELECTION CAROUSEL */}
          <div className="bg-white p-1.5 rounded-2xl border-2 border-slate-300 flex items-center justify-between shadow-md">
            <button
              onClick={() => setActiveTab("recommendations")}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "recommendations" 
                  ? "bg-indigo-600 text-white shadow-md border-b-2 border-indigo-700" 
                  : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Compare Recs
            </button>
            <button
              onClick={() => setActiveTab("latent")}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "latent" 
                  ? "bg-indigo-600 text-white shadow-md border-b-2 border-indigo-700" 
                  : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
              }`}
            >
              <Cpu className="w-4 h-4" />
              SVD Latent Space
            </button>
            <button
              onClick={() => setActiveTab("heatmap")}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "heatmap" 
                  ? "bg-indigo-600 text-white shadow-md border-b-2 border-indigo-700" 
                  : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
              }`}
            >
              <Table className="w-4 h-4" />
              Matrix Heatmap
            </button>
            <button
              onClick={() => setActiveTab("explainer")}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "explainer" 
                  ? "bg-indigo-600 text-white shadow-md border-b-2 border-indigo-700" 
                  : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              Math Explainer
            </button>
          </div>

          {/* DYNAMIC VIEWPORTS */}
          <div className="flex-1">
            {activeTab === "recommendations" && (
              <div className="space-y-6">
                
                {/* GEMINI HYBRID PLATFORM PANEL */}
                <div className="bg-indigo-950 text-white rounded-2xl p-5 shadow-lg relative overflow-hidden border-2 border-amber-500">
                  <div className="absolute top-0 right-0 h-28 w-28 bg-radial-gradient from-amber-500/25 to-transparent rounded-full pointer-events-none"></div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-sans font-black text-xs sm:text-sm tracking-wider uppercase text-amber-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                      Gemini Indian Hybrid Recommendation Engine
                    </h3>
                    
                    <button
                      onClick={() => fetchGeminiHybridRecs(selectedUserId, ratings)}
                      disabled={isLoadingHybrid}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-purple-200 hover:text-white transition-all disabled:opacity-50"
                      title="Request live Gemini curation"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHybrid ? "animate-spin" : ""}`} />
                    </button>
                  </div>

                  {isLoadingHybrid ? (
                    <div className="py-8 text-center space-y-3">
                      <div className="h-6 w-6 rounded-full border-2 border-purple-400 border-t-transparent animate-spin mx-auto"></div>
                      <p className="text-xs text-purple-200">Analyzing rating tendencies and descriptive semantic overlap...</p>
                    </div>
                  ) : errorMsg ? (
                    <div className="bg-purple-950/50 rounded-xl p-3 border border-purple-800 text-xs mb-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                        <AlertCircle className="w-4 h-4" />
                        <span>Could not contact Gemini API</span>
                      </div>
                      <p className="text-purple-200/90 leading-relaxed text-[11px]">
                        Failed: {errorMsg}. Using locally seeded content-matching fallback.
                      </p>
                    </div>
                  ) : isUsingFallback ? (
                    <div className="bg-amber-950/30 rounded-xl p-2.5 border border-amber-800 text-[10.5px] text-amber-200 mb-3 leading-relaxed">
                      ⚠️ Running local fallback NLP. Configure process.env.GEMINI_API_KEY in the Secrets menu to activate full Gemini neural reasoning.
                    </div>
                  ) : null}

                  {/* AI Recommendations List */}
                  {!isLoadingHybrid && (
                    <div className="space-y-3">
                      {hybridRecs.map((rec, i) => {
                        const prod = PRODUCTS.find(p => p.id === rec.productId);
                        if (!prod) return null;
                        return (
                          <div 
                            key={i} 
                            onClick={() => {
                              const el = document.getElementById(`product-card-${prod.id}`);
                              el?.scrollIntoView({ behavior: "smooth", block: "center" });
                            }}
                            className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl p-3 cursor-pointer transition-all"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-bold text-xs truncate max-w-[70%]">{prod.name}</span>
                              <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-400/20 px-2 py-0.5 rounded-md">
                                {rec.confidence.toFixed(0)}% Match
                              </span>
                            </div>
                            <p className="text-[11px] text-purple-100 leading-normal mb-1.5 italic">
                              "{rec.explanation}"
                            </p>
                            {rec.matchingKeywords && rec.matchingKeywords.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {rec.matchingKeywords.map((kw: string, kIdx: number) => (
                                  <span key={kIdx} className="text-[9px] bg-white/15 px-1.5 py-0.5 rounded font-medium text-white/90">
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* SIDE-BY-SIDE RECOMMENDATION LIST COMPARISON */}
                <div className="bg-white rounded-2xl border-2 border-slate-300 p-5 shadow-md">
                  <h3 className="font-sans font-extrabold text-slate-900 text-sm mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    Engine Predictions Side-by-Side
                  </h3>

                  <div className="space-y-4">
                    
                    {/* Collaborative Filtering list */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-indigo-600" />
                          1. Collaborative Filtering
                        </span>
                        <span className="text-[10px] font-bold text-indigo-600">User Cosine Mean</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {cfResult.recommendations.map((rec, idx) => {
                          const prod = PRODUCTS.find(p => p.id === rec.productId);
                          return (
                            <div key={idx} className="bg-slate-50 border-2 border-slate-200 p-2 rounded-lg text-center shadow-xs">
                              <p className="text-[10px] font-extrabold truncate text-slate-900">{prod?.name}</p>
                              <p className="text-xs font-mono font-black text-indigo-600 mt-1">{rec.score.toFixed(1)}★</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* SVD predictions */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5 text-amber-600" />
                          2. SVD Matrix Factorization
                        </span>
                        <span className="text-[10px] font-bold text-amber-600">SGD Learnt Projections</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {svdRecsForUser.map((rec, idx) => {
                          const prod = PRODUCTS.find(p => p.id === rec.productId);
                          return (
                            <div key={idx} className="bg-slate-50 border-2 border-slate-200 p-2 rounded-lg text-center shadow-xs">
                              <p className="text-[10px] font-extrabold truncate text-slate-900">{prod?.name}</p>
                              <p className="text-xs font-mono font-black text-amber-600 mt-1">{rec.score.toFixed(1)}★</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Content Based NLP list */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                          <Brain className="w-3.5 h-3.5 text-emerald-600" />
                          3. Description NLP Content Match
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600">Term-Freq Bag-of-Words</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {nlpRecs.map((rec, idx) => {
                          const prod = PRODUCTS.find(p => p.id === rec.productId);
                          return (
                            <div key={idx} className="bg-slate-50 border-2 border-slate-200 p-2 rounded-lg text-center shadow-xs">
                              <p className="text-[10px] font-extrabold truncate text-slate-900">{prod?.name}</p>
                              <p className="text-xs font-mono font-black text-emerald-600 mt-1">{rec.score.toFixed(1)}★</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {activeTab === "latent" && (
              <LatentSpaceChart latentFactors={svdResult.explanation.latentFactors} />
            )}

            {activeTab === "heatmap" && (
              <MatrixHeatmap 
                products={PRODUCTS} 
                users={USER_PROFILES} 
                ratings={ratings} 
                selectedUserId={selectedUserId}
                collaborativeRecs={cfResult.recommendations}
                svdRecs={svdRecsForUser}
              />
            )}

            {activeTab === "explainer" && (
              <MathExplainer selectedUserName={selectedUser.name} />
            )}
          </div>

        </section>

      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 E-commerce Recommender Playground. Constructed with full collaborative, latent, and Gemini Hybrid engines.</p>
        </div>
      </footer>

    </div>
  );
}
