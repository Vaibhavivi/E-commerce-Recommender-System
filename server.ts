import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON requests
app.use(express.json());

// Initialize GoogleGenAI SDK safely
// Securely loaded from server environment
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Hybrid AI recommendations will fall back to local rule-based models.");
      throw new Error("GEMINI_API_KEY is missing");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST API endpoint: Hybrid recommendation powered by Gemini NLP
app.post("/api/recommendations/hybrid", async (req, res) => {
  try {
    const { userHistory, products, userProfileName, userPersona } = req.body;

    if (!userHistory || !products) {
      return res.status(400).json({ error: "Missing userHistory or products in request body" });
    }

    try {
      const ai = getAiClient();
      
      const prompt = `
You are a highly sophisticated E-commerce Recommender System catering to the Indian market.
We want to generate personalized product recommendations for a user named "${userProfileName}" who has the following persona profile: "${userPersona}".
All prices in our database are represented in Indian Rupees (₹).

Below is the user's explicit rating history (on a scale of 1 to 5, where 5 is best):
${JSON.stringify(userHistory, null, 2)}

Below is our catalog of available products (with descriptions and tags):
${JSON.stringify(products, null, 2)}

Your Goal:
Perform content-based matching by analyzing the semantic meaning of product descriptions and tags (NLP). Align this content with the user's tastes expressed through their ratings (positive preferences for highly rated products, negative preferences for lower-rated products).
Suggest the top 3 products from the available catalog that the user HAS NOT rated yet. Use spelling conventions and localized references appropriate for an Indian context (e.g., "favourite", "curated for Bangalore weather", "perfect for Indian coffee lovers", etc. where fitting).

Format your output strictly as a JSON object with a single "recommendations" field containing an array of objects. Each object should have:
1. productId: string (must match an id from the catalog)
2. confidence: number (a percentage score from 0 to 100 of how well it matches)
3. explanation: string (a short, highly personalized 1-2 sentence explanation of *why* this product is recommended, explicitly referencing the user's rated items or interests. Speak directly to the user in a professional, helpful tone, e.g., "Since you rated the cast iron skillet 5 stars...")
4. matchingKeywords: string[] (2-3 keywords or tags that link their preferences to this item)
`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                productId: { type: Type.STRING },
                confidence: { type: Type.NUMBER },
                explanation: { type: Type.STRING },
                matchingKeywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["productId", "confidence", "explanation", "matchingKeywords"]
            }
          }
        },
        required: ["recommendations"]
      };

      const responseText = await generateRecommendationsWithRetry(ai, prompt, responseSchema);
      const recommendationData = JSON.parse(responseText.trim());
      return res.json(recommendationData);

    } catch (apiError: any) {
      console.error("Gemini API Error:", apiError);
      // Fallback response if Gemini API key is missing or call fails
      // We will perform a simple keyword overlap NLP fallback locally
      return res.status(200).json({
        isFallback: true,
        errorMsg: apiError.message || "API error",
        recommendations: generateLocalFallbackRecommendations(userHistory, products)
      });
    }
  } catch (err: any) {
    console.error("Server Error in hybrid recommendations:", err);
    return res.status(500).json({ error: "Internal Server Error", details: err.message });
  }
});

// Helper function to call Gemini with retries and a fallback model in case of high demand (503)
async function generateRecommendationsWithRetry(ai: any, prompt: string, responseSchema: any): Promise<string> {
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    const maxRetries = 2;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempting Gemini recommendation using ${model} (attempt ${attempt}/${maxRetries})...`);
        const response = await ai.models.generateContent({
          model: model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error(`Empty response text from model ${model}`);
        }
        return text;
      } catch (err: any) {
        lastError = err;
        console.warn(`Error on model ${model} (attempt ${attempt}/${maxRetries}):`, err.message || err);
        
        if (attempt < maxRetries) {
          // Exponential backoff delay
          const delay = 400 * attempt;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }
  }

  throw lastError || new Error("Failed after retrying all models");
}

// Helper function to generate a smart local fallback recommendations if Gemini fails
function generateLocalFallbackRecommendations(userHistory: any[], products: any[]) {
  // Get products user hasn't rated
  const ratedIds = new Set(userHistory.map(h => h.productId));
  const unratedProducts = products.filter(p => !ratedIds.has(p.id));

  // Determine user's favorite tags/categories from highly rated products (rating >= 4)
  const highRated = userHistory.filter(h => h.rating >= 4);
  const preferredTags = new Set<string>();
  const preferredCategories = new Set<string>();

  highRated.forEach(h => {
    const product = products.find(p => p.id === h.productId);
    if (product) {
      product.tags.forEach((t: string) => preferredTags.add(t.toLowerCase()));
      preferredCategories.add(product.category);
    }
  });

  // Score unrated products based on category and tag overlap
  const scored = unratedProducts.map(product => {
    let score = 0;
    const matchingKeywords: string[] = [];

    if (preferredCategories.has(product.category)) {
      score += 3;
      matchingKeywords.push(product.category);
    }

    product.tags.forEach((tag: string) => {
      if (preferredTags.has(tag.toLowerCase())) {
        score += 2;
        if (matchingKeywords.length < 3) {
          matchingKeywords.push(tag);
        }
      }
    });

    // Baseline random rating score component to introduce diversity
    const confidence = Math.min(60 + score * 8 + Math.floor(Math.random() * 10), 98);
    
    // Generate simple content-based explanation
    const favoriteCategoryItem = highRated.find(h => {
      const p = products.find(prod => prod.id === h.productId);
      return p && p.category === product.category;
    });
    
    let explanation = `This fits your interest in ${product.category}.`;
    if (favoriteCategoryItem) {
      const favProd = products.find(p => p.id === favoriteCategoryItem.productId);
      explanation = `Since you enjoyed the ${favProd?.name}, you might also appreciate this ${product.category} item with matching traits.`;
    } else if (matchingKeywords.length > 0) {
      explanation = `Matches your preference for products with features like ${matchingKeywords.join(" and ")}.`;
    }

    return {
      productId: product.id,
      confidence,
      explanation,
      matchingKeywords: matchingKeywords.length > 0 ? matchingKeywords : [product.category]
    };
  });

  // Sort by score/confidence and take top 3
  return scored.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
}

// Start Server & Vite Setup
async function startServer() {
  // Vite dev server middleware integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets from dist/ directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`E-commerce Recommender Server running at http://localhost:${PORT}`);
  });
}

startServer();
