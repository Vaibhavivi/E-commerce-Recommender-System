# IndicRecs AI: Hybrid Recommendation Engine & Live SVD Playground 🇮🇳 🛍️

An interactive full-stack e-commerce recommendation engine playground customized for Indian customer personas and product catalogs. This application runs multiple recommendation algorithms live side-by-side—including memory-based Collaborative Filtering, browser-trained **SVD (Singular Value Decomposition)** Matrix Factorization via Stochastic Gradient Descent (SGD), Term-Frequency NLP Content-Matching, and deep neural **Gemini AI Hybrid Recommendations**.

All pricing is represented in **Indian Rupees (₹)**, and user profiles represent authentic Indian consumer personas with specific localized affinities.

---

## 📸 Application Screenshots

*Here are the key visual interfaces of the playground. You can replace the placeholder paths below with your actual screenshots once you capture them!*

### 1. Main Recommendation Dashboard
Place your main dashboard screenshot here to highlight the active user selection, Indian products catalog, and hybrid recommendations panel.

```markdown
![Main Recommendation Dashboard](screenshots/dashboard.png)
```
> *Placeholder: Customize user ratings on items, trigger live Gemini-curated explanations, and instantly filter the catalog by recommendation source.*

### 2. Live SVD Latent Space Mapping
Place your interactive 2D SVD scatter plot screenshot here to showcase coordinate projection.

```markdown
![SVD Latent Space Map](screenshots/latent_space.png)
```
> *Placeholder: This interactive chart maps items and users into a continuous 2D space trained in real-time inside your browser using SGD.*

### 3. Sparse User-Item Matrix Heatmap
Place your heatmap spreadsheet visualization screenshot here.

```markdown
![Interactive Heatmap Matrix](screenshots/heatmap_matrix.png)
```
> *Placeholder: Shows rated cells in solid colors and missing cells with live predicted ratings computed directly by the SVD model.*

### 4. Mathematical Explainer Panel
Place your mathematical equations and SGD formula guide screenshot here.

```markdown
![Math Explainer](screenshots/math_explainer.png)
```
> *Placeholder: Full educational walk-through outlining the Cosine Similarity, bias offsets, and update rules running on each user interaction.*

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS (v4), Motion (Framer Motion) for beautiful card animations, Lucide React (icons)
- **Backend Service:** Node.js, Express.js (Vite middleware proxy mode)
- **Data Visualizations:** Recharts (Scatter Plot, Heatmaps)
- **Generative AI:** `@google/genai` (SDK integrating Gemini models with server-side API proxying)
- **Language & Build Tools:** TypeScript, tsx, esbuild (bundles server down to a production-ready standalone CJS package)

---

## 🧠 Recommendation Engines Under the Hood

### 1. User-User Collaborative Filtering (Memory-Based)
Calculates taste proximity index among active Indian profiles using the **Cosine Similarity** formula over rating rows:
$$\text{Sim}(u, v) = \frac{\sum (R_{ui} \cdot R_{vi})}{\sqrt{\sum R_{ui}^2} \cdot \sqrt{\sum R_{vi}^2}}$$
Missing ratings are assumed as zero, and final predicted ratings weigh the neighbor's rating by their similarity coefficients.

### 2. SVD Matrix Factorization (Model-Based)
Maps sparse historical cells into a 2-dimensional continuous latent space. It runs **Stochastic Gradient Descent (SGD)** with 100 epochs right in the browser upon every rating modification:
$$\hat{R}(u, i) = \mu + b_u + b_i + P_u \cdot Q_i^T$$
SGD adjusts user biases ($b_u$), item biases ($b_i$), user latent factors ($P_u$), and item latent factors ($Q_i$) on every cell loss step.

### 3. Term-Frequency NLP Content Matcher (Bag-of-Words)
Builds token-frequency vectors from product descriptions and tags by stripping punctuation/stop-words. It constructs an "Ideal Interest Profile" vector for the user based on their highly-rated items and recommends catalog items matching that vector.

### 4. Gemini AI Hybrid Model (Semantic Curation)
Proxies secure server-side requests to Gemini, sending localized customer bio personas and rating context. Gemini reasons over deep semantic preferences—such as recognizing that a user who rated a hand-grinder highly values "tactile artisan craft"—and responds with a structured JSON containing confidence metrics and conversational Indian English explanations.

---

## 🚀 Setup & Installation

Follow these steps to run the applet locally or prepare it for production.

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- NPM (comes pre-bundled with Node)

### 1. Clone & Install Dependencies
Clone your GitHub repository and run the install step:
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
npm install
```

### 2. Configure Environment Secrets
Create a `.env` file in the root directory (based on `.env.example`):
```bash
cp .env.example .env
```
Add your Google Gemini API key to activate full semantic reasoning features:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Launch Development Server
Starts the Node/Express server on port `3000` with Vite middleware mounted for hot-reloads:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Compile Production Builds
Bundles the React client application and compiles the TypeScript Express backend into a single self-contained CommonJS target (`dist/server.cjs`) using `esbuild`:
```bash
npm run build
```
Launch the compiled standalone server in production mode:
```bash
npm start
```

---

## 🤝 Contribution Guidelines
1. Fork the project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.
