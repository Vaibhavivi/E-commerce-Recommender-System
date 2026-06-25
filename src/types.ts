export interface Product {
  id: string;
  name: string;
  category: "Tech" | "Fashion" | "Outdoors" | "Home & Kitchen" | "Books";
  price: number;
  description: string;
  tags: string[];
  imageUrl: string;
}

export interface UserRating {
  userId: string;
  productId: string;
  rating: number; // 1 to 5 stars
  timestamp: string;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  persona: string;
  preferredCategories: string[];
  bio: string;
}

export interface RecommendationResult {
  productId: string;
  score: number; // predicted rating or confidence
  explanation: string;
  algorithm: "Collaborative" | "SVD" | "NLP_Content" | "Gemini_Hybrid";
  matchingKeywords?: string[];
}

export interface LatentFactor {
  id: string; // productId or userId
  name: string;
  type: "user" | "product";
  x: number; // Latent Factor 1 (e.g. tech/practical)
  y: number; // Latent Factor 2 (e.g. lifestyle/outdoors)
}

export interface RecommendationComparison {
  Collaborative: RecommendationResult[];
  SVD: RecommendationResult[];
  NLP_Content: RecommendationResult[];
  Gemini_Hybrid: RecommendationResult[];
  isLoadingHybrid: boolean;
}
