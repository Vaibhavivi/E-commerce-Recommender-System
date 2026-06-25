import { Product, UserRating, UserProfile, RecommendationResult, LatentFactor } from "../types";

// ==========================================
// 1. HELPER: Cosine Similarity
// ==========================================
export function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Helper to get user ratings vector across all products
export function getUserRatingsVector(userId: string, ratings: UserRating[], products: Product[]): number[] {
  return products.map(p => {
    const r = ratings.find(rating => rating.userId === userId && rating.productId === p.id);
    return r ? r.rating : 0; // Unrated is 0
  });
}

// Get user average rating (for mean-centering if needed, or general stats)
export function getUserAverageRating(userId: string, ratings: UserRating[]): number {
  const userRatings = ratings.filter(r => r.userId === userId);
  if (userRatings.length === 0) return 3.0; // default middle
  const sum = userRatings.reduce((acc, curr) => acc + curr.rating, 0);
  return sum / userRatings.length;
}

// ==========================================
// 2. COLLABORATIVE FILTERING ENGINE (USER-USER)
// ==========================================
export interface CollaborativeFilteringExplanation {
  similarities: { otherUserId: string; otherUserName: string; similarity: number; ratings: { [pId: string]: number } }[];
  steps: { productId: string; name: string; formula: string; prediction: number }[];
}

export function runCollaborativeFiltering(
  targetUserId: string,
  ratings: UserRating[],
  products: Product[],
  users: UserProfile[]
): { recommendations: RecommendationResult[]; explanationData: CollaborativeFilteringExplanation } {
  const targetRatingsVec = getUserRatingsVector(targetUserId, ratings, products);
  const ratedProductIds = new Set(
    ratings.filter(r => r.userId === targetUserId).map(r => r.productId)
  );
  
  // 1. Calculate similarity with all other users
  const similarities = users
    .filter(u => u.id !== targetUserId)
    .map(u => {
      const otherVec = getUserRatingsVector(u.id, ratings, products);
      const similarity = calculateCosineSimilarity(targetRatingsVec, otherVec);
      
      // map ratings for quick reference
      const userRatingsMap: { [pId: string]: number } = {};
      products.forEach((p, idx) => {
        if (otherVec[idx] > 0) userRatingsMap[p.id] = otherVec[idx];
      });

      return {
        otherUserId: u.id,
        otherUserName: u.name,
        similarity,
        ratings: userRatingsMap
      };
    })
    .sort((a, b) => b.similarity - a.similarity);

  // 2. Predict ratings for unrated products
  const recommendations: RecommendationResult[] = [];
  const steps: CollaborativeFilteringExplanation["steps"] = [];

  const unratedProducts = products.filter(p => !ratedProductIds.has(p.id));

  unratedProducts.forEach(product => {
    let weightedSum = 0;
    let similaritySum = 0;
    const contributors: string[] = [];

    similarities.forEach(sim => {
      const otherRating = sim.ratings[product.id];
      // Only use neighbors with positive similarity who rated the product
      if (sim.similarity > 0 && otherRating !== undefined) {
        weightedSum += sim.similarity * otherRating;
        similaritySum += sim.similarity;
        contributors.push(`${sim.otherUserName} (Sim: ${sim.similarity.toFixed(2)}, Rated: ${otherRating}★)`);
      }
    });

    if (similaritySum > 0) {
      const predictedRating = weightedSum / similaritySum;
      const formula = `(${similarities
        .filter(sim => sim.similarity > 0 && sim.ratings[product.id] !== undefined)
        .map(sim => `${sim.similarity.toFixed(2)} * ${sim.ratings[product.id]}`)
        .join(" + ")}) / (${similarities
        .filter(sim => sim.similarity > 0 && sim.ratings[product.id] !== undefined)
        .map(sim => sim.similarity.toFixed(2))
        .join(" + ")})`;

      recommendations.push({
        productId: product.id,
        score: predictedRating,
        algorithm: "Collaborative",
        explanation: `Based on similar profiles: ${contributors.slice(0, 2).join(", ")}.`
      });

      steps.push({
        productId: product.id,
        name: product.name,
        formula,
        prediction: predictedRating
      });
    } else {
      // Fallback: Global category popularity or default average
      const productRatings = ratings.filter(r => r.productId === product.id);
      const avg = productRatings.length > 0 
        ? productRatings.reduce((sum, r) => sum + r.rating, 0) / productRatings.length
        : 3.5;

      recommendations.push({
        productId: product.id,
        score: avg,
        algorithm: "Collaborative",
        explanation: `Seeded using general catalog popularity across other users.`
      });

      steps.push({
        productId: product.id,
        name: product.name,
        formula: "No direct neighbors. Falling back to global item average rating.",
        prediction: avg
      });
    }
  });

  // Sort by highest predicted rating
  const sortedRecs = recommendations.sort((a, b) => b.score - a.score).slice(0, 3);

  return {
    recommendations: sortedRecs,
    explanationData: { similarities, steps }
  };
}


// ==========================================
// 3. MATRIX FACTORIZATION (SVD USING SGD)
// ==========================================
export interface SVDExplanation {
  epochs: number;
  finalLoss: number;
  latentFactors: LatentFactor[];
}

export function trainSVD(
  ratings: UserRating[],
  products: Product[],
  users: UserProfile[],
  epochs: number = 100,
  latentDim: number = 2
): { recommendations: { [userId: string]: RecommendationResult[] }; explanation: SVDExplanation } {
  
  // Map IDs to indexes
  const userIndexMap = new Map<string, number>();
  users.forEach((u, i) => userIndexMap.set(u.id, i));

  const productIndexMap = new Map<string, number>();
  products.forEach((p, i) => productIndexMap.set(p.id, i));

  const numUsers = users.length;
  const numProducts = products.length;

  // Initialize Latent Factors P (users) and Q (products) randomly
  // We use deterministic pseudo-random seeds so chart is stable but updates on rating changes
  const P: number[][] = Array.from({ length: numUsers }, (_, uIdx) => {
    const seedX = Math.sin(uIdx + 1) * 0.5;
    const seedY = Math.cos(uIdx + 1) * 0.5;
    return [seedX, seedY];
  });

  const Q: number[][] = Array.from({ length: numProducts }, (_, pIdx) => {
    const seedX = Math.sin(pIdx + 10) * 0.5;
    const seedY = Math.cos(pIdx + 10) * 0.5;
    return [seedX, seedY];
  });

  // Biases
  const globalBias = ratings.reduce((sum, r) => sum + r.rating, 0) / (ratings.length || 1);
  const userBiases = new Array(numUsers).fill(0);
  const productBiases = new Array(numProducts).fill(0);

  // SGD parameters
  const gamma = 0.08; // learning rate
  const lambda = 0.03; // regularization penalty

  let finalLoss = 0;

  // SGD Training loop
  for (let step = 0; step < epochs; step++) {
    let lossSum = 0;
    
    ratings.forEach(rating => {
      const uIdx = userIndexMap.get(rating.userId);
      const pIdx = productIndexMap.get(rating.productId);

      if (uIdx !== undefined && pIdx !== undefined) {
        // Dot product of latent vectors
        let dot = 0;
        for (let d = 0; d < latentDim; d++) {
          dot += P[uIdx][d] * Q[pIdx][d];
        }

        // Predicted rating
        const prediction = globalBias + userBiases[uIdx] + productBiases[pIdx] + dot;
        
        // Prediction Error
        const error = rating.rating - prediction;
        lossSum += error * error;

        // Update biases
        userBiases[uIdx] += gamma * (error - lambda * userBiases[uIdx]);
        productBiases[pIdx] += gamma * (error - lambda * productBiases[pIdx]);

        // Update latent factors P and Q
        for (let d = 0; d < latentDim; d++) {
          const pOld = P[uIdx][d];
          const qOld = Q[pIdx][d];

          P[uIdx][d] += gamma * (error * qOld - lambda * pOld);
          Q[pIdx][d] += gamma * (error * pOld - lambda * qOld);
        }
      }
    });

    finalLoss = Math.sqrt(lossSum / (ratings.length || 1));
  }

  // Compile LatentFactor output objects for coordinates plotting (scaled for better visual scattering)
  const latentFactors: LatentFactor[] = [];
  
  users.forEach((u, uIdx) => {
    latentFactors.push({
      id: u.id,
      name: u.name,
      type: "user",
      x: Number((P[uIdx][0] * 1.5).toFixed(3)),
      y: Number((P[uIdx][1] * 1.5).toFixed(3))
    });
  });

  products.forEach((p, pIdx) => {
    latentFactors.push({
      id: p.id,
      name: p.name,
      type: "product",
      x: Number((Q[pIdx][0] * 1.5).toFixed(3)),
      y: Number((Q[pIdx][1] * 1.5).toFixed(3))
    });
  });

  // Calculate recommendations for all users
  const userRecs: { [userId: string]: RecommendationResult[] } = {};

  users.forEach(user => {
    const uIdx = userIndexMap.get(user.id)!;
    const ratedProductIds = new Set(ratings.filter(r => r.userId === user.id).map(r => r.productId));
    const recList: RecommendationResult[] = [];

    products.forEach(product => {
      // Predict only for unrated items
      if (!ratedProductIds.has(product.id)) {
        const pIdx = productIndexMap.get(product.id)!;
        let dot = 0;
        for (let d = 0; d < latentDim; d++) {
          dot += P[uIdx][d] * Q[pIdx][d];
        }
        
        const predictedRating = Math.max(1, Math.min(5, globalBias + userBiases[uIdx] + productBiases[pIdx] + dot));

        // Figure out principal dimension
        // Factor 1 (X) could represent "Technicality vs Artistry"
        // Factor 2 (Y) could represent "Indoor Comfort vs Rugged Adventure"
        const pX = P[uIdx][0];
        const pY = P[uIdx][1];
        const qX = Q[pIdx][0];
        const qY = Q[pIdx][1];

        // Explanation matches latent alignment
        let factorMatchText = "Aligned with your hidden preference traits";
        if (Math.abs(pX * qX) > Math.abs(pY * qY)) {
          factorMatchText = qX * pX > 0 
            ? "Strong alignment on technical/design sophistication traits" 
            : "Contrasts other complex items you rated negatively";
        } else {
          factorMatchText = qY * pY > 0 
            ? "Strong alignment on lifestyle/environmental setting preferences" 
            : "Optimized fit matching your indoor/outdoor profile";
        }

        recList.push({
          productId: product.id,
          score: predictedRating,
          algorithm: "SVD",
          explanation: `${factorMatchText} (MF Projection Factor 1: ${(qX * pX).toFixed(2)}, Factor 2: ${(qY * pY).toFixed(2)}).`
        });
      }
    });

    // Sort and take top 3
    userRecs[user.id] = recList.sort((a, b) => b.score - a.score).slice(0, 3);
  });

  return {
    recommendations: userRecs,
    explanation: {
      epochs,
      finalLoss,
      latentFactors
    }
  };
}


// ==========================================
// 4. CONTENT-BASED NLP (TF-IDF SIMILARITY)
// ==========================================
// A lightweight client-side bag-of-words keyword frequency tokenizer
export function tokenizeText(text: string): { [word: string]: number } {
  const words = text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, "") // remove punctuation
    .split(/\s+/);
  
  const stopwords = new Set([
    "a", "an", "the", "and", "or", "but", "is", "are", "was", "with", 
    "for", "to", "in", "on", "at", "by", "of", "from", "it", "its", 
    "your", "you", "our", "we", "this", "that", "these", "those"
  ]);

  const freqs: { [word: string]: number } = {};
  words.forEach(w => {
    if (w.length > 2 && !stopwords.has(w)) {
      freqs[w] = (freqs[w] || 0) + 1;
    }
  });

  return freqs;
}

export function runContentBasedNLP(
  targetUserId: string,
  ratings: UserRating[],
  products: Product[]
): RecommendationResult[] {
  const userRatings = ratings.filter(r => r.userId === targetUserId);
  const ratedProductIds = new Set(userRatings.map(r => r.productId));

  if (userRatings.length === 0) {
    // If no ratings, return top products matching default category overlap
    return [];
  }

  // 1. Build a vocabulary of all descriptive words across all products
  const productVocabMaps = products.map(p => {
    const textContent = `${p.name} ${p.category} ${p.description} ${p.tags.join(" ")}`;
    return {
      productId: p.id,
      freqs: tokenizeText(textContent)
    };
  });

  const vocabulary = new Set<string>();
  productVocabMaps.forEach(m => {
    Object.keys(m.freqs).forEach(w => vocabulary.add(w));
  });
  const vocabArray = Array.from(vocabulary);

  // Helper to convert term freq map to vector
  const getDocVector = (freqMap: { [word: string]: number }): number[] => {
    return vocabArray.map(word => freqMap[word] || 0);
  };

  // 2. Compute vectors for all products
  const productVectors = productVocabMaps.map(m => ({
    productId: m.productId,
    vector: getDocVector(m.freqs)
  }));

  // 3. Build target user's preference vector
  // Highly rated items (>=4) add positively to the vector, low rated (<=2) subtract!
  const userPrefVector = new Array(vocabArray.length).fill(0);
  let positiveRatingCount = 0;

  userRatings.forEach(ur => {
    const prodVectorObj = productVectors.find(pv => pv.productId === ur.productId);
    if (prodVectorObj) {
      // rating multiplier centered around 3 (e.g. 5★ gives +2, 2★ gives -1, 1★ gives -2)
      const multiplier = ur.rating - 3.0; 
      if (ur.rating >= 4) positiveRatingCount++;
      
      for (let i = 0; i < vocabArray.length; i++) {
        userPrefVector[i] += prodVectorObj.vector[i] * multiplier;
      }
    }
  });

  // Clamp user vector elements to positive (or let them stay to penalize bad words)
  // Standard content recommendation maps positive interests
  for (let i = 0; i < userPrefVector.length; i++) {
    if (userPrefVector[i] < 0) userPrefVector[i] = 0; // standard preference mapping
  }

  // 4. Score unrated products based on cosine similarity with User Profile Vector
  const unratedProducts = products.filter(p => !ratedProductIds.has(p.id));
  const scored = unratedProducts.map(product => {
    const prodVectorObj = productVectors.find(pv => pv.productId === product.id)!;
    const similarity = calculateCosineSimilarity(userPrefVector, prodVectorObj.vector);

    // Identify top matching words for explanation
    const matchingWords: { word: string; score: number }[] = [];
    vocabArray.forEach((word, idx) => {
      if (userPrefVector[idx] > 0 && prodVectorObj.vector[idx] > 0) {
        matchingWords.push({ word, score: userPrefVector[idx] * prodVectorObj.vector[idx] });
      }
    });

    matchingWords.sort((a, b) => b.score - a.score);
    const keywords = matchingWords.slice(0, 3).map(mw => mw.word);

    return {
      productId: product.id,
      score: 1.0 + similarity * 4.0, // scale similarity (0-1) to rating range (1-5)
      algorithm: "NLP_Content" as const,
      explanation: keywords.length > 0
        ? `NLP Match: High semantic alignment on features like "${keywords.join('", "')}".`
        : `Matches general keywords in your preferred categories.`,
      matchingKeywords: keywords.length > 0 ? keywords : [product.category]
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 3);
}
