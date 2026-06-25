import { HelpCircle, Brain, Layers, Cpu, Code } from "lucide-react";

interface MathExplainerProps {
  selectedUserName: string;
}

export default function MathExplainer({ selectedUserName }: MathExplainerProps) {
  return (
    <div className="bg-white rounded-2xl border-2 border-slate-300 p-5 shadow-md flex flex-col h-full leading-relaxed">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-sans font-extrabold text-slate-900 text-base flex items-center gap-2">
            Mathematical Explainer & Playground Manual
          </h3>
          <p className="text-xs text-slate-600 font-medium">
            Learn the exact algorithms running live in your browser and on our server for {selectedUserName}.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] bg-indigo-50 border-2 border-indigo-200 text-indigo-700 px-3 py-1 rounded-md font-bold">
          <HelpCircle className="w-3.5 h-3.5 animate-bounce" />
          Playground Manual
        </div>
      </div>

      <div className="space-y-6 text-sm text-slate-700">
        
        {/* Collaborative Filtering */}
        <div className="border-l-4 border-indigo-600 pl-4 space-y-2">
          <h4 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
            <Layers className="w-4 h-4 text-indigo-600" />
            1. User-User Collaborative Filtering (Memory-Based)
          </h4>
          <p className="text-xs text-slate-600 font-medium">
            This method identifies users who share similar rating behaviors. If other users with matching taste highly rated a product that <strong className="text-slate-900">{selectedUserName}</strong> hasn't seen yet, we recommend it.
          </p>
          <div className="bg-slate-50 p-3 rounded-lg font-mono text-[11px] leading-relaxed text-slate-800 border-2 border-slate-200">
            <span className="text-slate-500 block font-sans font-bold mb-1 uppercase tracking-wider text-[9px]">Cosine Similarity Formula:</span>
            Sim(u, v) = cos(θ) = (U_u · V_v) / (||U_u|| * ||V_v||)
            <br />
            Sim(u, v) = Σ(R_ui * R_vi) / [ √(Σ R_ui²) * √(Σ R_vi²) ]
            <p className="text-[10px] text-slate-500 font-sans mt-2">
              where <strong className="text-slate-800">R_ui</strong> is user <strong className="text-slate-800">u</strong>'s rating for item <strong className="text-slate-800">i</strong>. Missing ratings are filled with 0.
            </p>
            <span className="text-slate-500 block font-sans font-bold mt-3 mb-1 uppercase tracking-wider text-[9px]">Rating Prediction Formula:</span>
            P(u, i) = Σ [ Sim(u, v) * R_vi ] / Σ |Sim(u, v)|
            <p className="text-[10px] text-slate-500 font-sans mt-1">
              We weigh neighbor ratings by their likeness to the target user. Unrated items are predicted dynamically.
            </p>
          </div>
        </div>

        {/* Matrix Factorization */}
        <div className="border-l-4 border-amber-500 pl-4 space-y-2">
          <h4 className="font-bold text-slate-800 flex items-center gap-2 text-sm uppercase tracking-wider">
            <Cpu className="w-4 h-4 text-amber-500" />
            2. SVD Matrix Factorization (Model-Based)
          </h4>
          <p className="text-xs text-slate-600 font-medium">
            Rather than relying on exact rating pairs, we assume ratings are driven by hidden (latent) factors, like "Technical-ness" or "Outdoorsy-ness". SVD learns a 2-dimensional vector for users (<strong className="text-slate-900">P_u</strong>) and items (<strong className="text-slate-900">Q_i</strong>).
          </p>
          <div className="bg-slate-50 p-3 rounded-lg font-mono text-[11px] leading-relaxed text-slate-800 border-2 border-slate-200">
            <span className="text-slate-500 block font-sans font-bold mb-1 uppercase tracking-wider text-[9px]">Predicted Rating Model:</span>
            R̂(u, i) = μ + b_u + b_i + P_u · Q_iᵀ
            <p className="text-[10px] text-slate-500 font-sans mt-1.5 mb-2">
              Where <strong className="text-slate-800">μ</strong> is global average rating, <strong className="text-slate-800">b_u</strong> is user bias, <strong className="text-slate-800">b_i</strong> is item bias, and <strong className="text-slate-800">P_u · Q_iᵀ</strong> is the 2D dot product coordinates.
            </p>
            <span className="text-slate-500 block font-sans font-bold mb-1 uppercase tracking-wider text-[9px]">SGD Update Equations per rated cell:</span>
            Error (e_ui) = R_ui - R̂(u, i)
            <br />
            b_u ← b_u + γ * (e_ui - λ * b_u)
            <br />
            b_i ← b_i + γ * (e_ui - λ * b_i)
            <br />
            P_u ← P_u + γ * (e_ui * Q_i - λ * P_u)
            <br />
            Q_i ← Q_i + γ * (e_ui * P_u - λ * Q_i)
            <p className="text-[10px] text-slate-500 font-sans mt-2">
              We execute 100 epochs of Stochastic Gradient Descent (SGD) live in your browser every time a rating changes! Learning rate <strong className="text-slate-800">γ = 0.08</strong> and regularization <strong className="text-slate-800">λ = 0.03</strong> prevent overfitting.
            </p>
          </div>
        </div>

        {/* Content NLP */}
        <div className="border-l-4 border-emerald-600 pl-4 space-y-2">
          <h4 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
            <Brain className="w-4 h-4 text-emerald-600" />
            3. Content-Based NLP (Description Term Vectors)
          </h4>
          <p className="text-xs text-slate-600 font-medium">
            We build keyword profiles for every product using description and tag data. For <strong className="text-slate-900">{selectedUserName}</strong>, we construct an "Ideal Interest Vector" as the weighted sum of rated product vectors.
          </p>
          <div className="bg-slate-50 p-3 rounded-lg font-mono text-[11px] leading-relaxed text-slate-800 border-2 border-slate-200">
            <span className="text-slate-500 block font-sans font-bold mb-1 uppercase tracking-wider text-[9px]">Text Tokenization Steps:</span>
            1. Lowercase description text and remove punctuations.
            <br />
            2. Strip standard stop words (e.g., "the", "and", "with").
            <br />
            3. Count remaining words to build term-frequency vectors: V_p.
            <br />
            4. Compute User Preference Vector: V_pref = Σ (Rating - 3.0) * V_p.
            <br />
            5. Recommendations = argmax_i cos(V_pref, V_pi) for unrated products.
          </div>
        </div>

        {/* Hybrid Gemini AI */}
        <div className="border-l-4 border-purple-600 pl-4 space-y-2">
          <h4 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
            <Code className="w-4 h-4 text-purple-600" />
            4. Hybrid Gemini AI Model (Semantic NLP + Collaborative)
          </h4>
          <p className="text-xs text-slate-600 font-medium">
            Our gold-standard backend recommender sends the active user's rating matrix and product descriptions to the server. Gemini evaluates semantic qualities (e.g., appreciating hand-ground burrs, artisanal leather, noise-isolation priorities) rather than pure term matches, producing deep explanatory connections.
          </p>
        </div>

      </div>
    </div>
  );
}
