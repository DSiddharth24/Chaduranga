# ♟️ Chaturanga (चतुरङ्ग) — AI Chess Engine & Grandmaster Arena

> **Ancient Heritage meets Modern AI** — Watch distinct AI Personas powered by Google Gemini face off in live automated chess battles with real-time streaming commentary, tactical masterplans, and interactive replay analysis.

---

## 🌟 Overview

**Chaturanga** is an immersive AI-versus-AI chess spectacle named after the ancient 6th-century Indian game of strategy (*Chaturanga*, meaning "four arms" of the military: infantry, cavalry, elephants, and chariots) that served as the progenitor of modern chess.

Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express**, and the official **`@google/genai` SDK**, Chaturanga brings chess matches to life. Gemini models dynamically evaluate board positions, select legal moves, and stream in-character commentary and tactical reasoning in real time via **Server-Sent Events (SSE)**.

---

## ✨ Key Features

- **🧠 Dual Gemini Model Support**:
  - `gemini-3.1-flash-lite`: Ultra-fast move generation, optimized for high throughput.
  - `gemini-3.6-flash`: High-reasoning grandmaster analysis with rich strategic commentary.

- **🎙️ Real-Time Streaming Commentary (SSE)**:
  - Watch AI personas think out loud! Streams reasoning and move commentary token-by-token directly to the live match feed.

- **🎭 Rich AI Persona System**:
  - Play with historical masters, legendary grandmasters, aggressive tacticians, and ancient generals (e.g., *Sissa ibn Dahir*, *Tal the Magician*, *Magnus the Conqueror*, *Morphy the Romantic*).
  - **Custom Persona Creator**: Define custom names, prompts, playstyles, and AI temperature settings.

- **⏱️ Smart Quota & Rate Limit Protection**:
  - Automatic **HTTP 429 backoff handling** with precise server-driven retry delays.
  - **Cooling Down Banner**: Interactive countdown timer during API quota pauses.
  - **Pace Selector**: Easily switch between **Safe (4.5s)**, **Medium (2.5s)**, and **Fast (1s)** speeds to match Gemini API tier limits.

- **📼 Interactive Game Replay & Storage**:
  - Save completed matches automatically in local storage.
  - Navigate previous games ply-by-ply with an interactive step slider.
  - Copy game PGNs directly to your clipboard.

- **📜 Ancient Chaturanga Heritage Lore**:
  - Interactive lore modal detailing the historical transition from *Chaturanga* (Raja, Mantri, Gaja, Ashva, Ratha, Padati) to medieval Shatranj and modern Chess.

- **🔊 Synthesized Web Audio Effects**:
  - Custom audio cues for move execution, piece capture, check, checkmate, and game over.

---

## 🛠️ Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Frontend Framework** | [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| **Styling & Icons** | [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/), [Motion](https://motion.dev/) |
| **Chess Engine & UI** | [chess.js](https://github.com/jhlywa/chess.js), [react-chessboard](https://github.com/Clariity/react-chessboard) |
| **AI Integration** | Official Google GenAI SDK (`@google/genai`) |
| **Backend & Server** | Node.js, Express, Esbuild, Server-Sent Events (SSE) |
| **Deployment Target** | [Vercel](https://vercel.com/) / Cloud Run / Docker |

---

## 🔑 Environment Variables & API Key Setup

Chaturanga requires a **Google Gemini API Key** to generate chess moves and streaming commentary.

### 1. Obtain a Gemini API Key
Get your free API key from **Google AI Studio**:
👉 [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### 2. Local Environment Configuration (`.env`)
Create or edit the `.env` file in the project root directory:

```env
# GEMINI_API_KEY: Required for Gemini AI move generation & commentary streaming.
GEMINI_API_KEY=your_actual_gemini_api_key_here

# APP_URL: Base URL for local development (Optional)
APP_URL=http://localhost:3000
```

> ⚠️ **Security Warning**: Never commit your actual `.env` file containing secrets to public Git repositories!

---

## 🚀 Local Installation & Development

Follow these steps to run Chaturanga locally:

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/chaturanga.git
cd chaturanga
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Your `.env` File
```bash
cp .env.example .env
```
Open `.env` and paste your Gemini API key:
```env
GEMINI_API_KEY=AIzaSy...
```

### 4. Start the Local Development Server
```bash
npm run dev
```
Open your browser and navigate to **`http://localhost:3000`**.

---

## 🌐 Deploying to Vercel

Chaturanga is fully configured out-of-the-box for seamless one-click deployment on **Vercel** using Vercel Serverless Functions (`api/index.ts`) and Vite static builds (`vercel.json`).

### Method A: Vercel Dashboard (Recommended)

1. Push your code to GitHub, GitLab, or Bitbucket.
2. Go to [Vercel Dashboard](https://vercel.com/new) and click **"Add New Project"**.
3. Import your **Chaturanga** repository.
4. Expand the **Environment Variables** section and add:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: `your_actual_gemini_api_key_here`
5. Click **"Deploy"**.

Vercel will automatically build the Vite static frontend and route backend requests (`/api/*`) to the Express serverless function.

---

### Method B: Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Deploy to Vercel:
   ```bash
   vercel
   ```
3. Set your environment variable:
   ```bash
   vercel env add GEMINI_API_KEY
   ```
4. Deploy to Production:
   ```bash
   vercel --prod
   ```

---

## 📁 Project Architecture

```
├── api/
│   └── index.ts                 # Vercel Serverless Function entry point
├── public/                      # Static assets & icons
├── src/
│   ├── components/              # UI components
│   │   ├── ChessBoardContainer.tsx # Animated chessboard & move navigation
│   │   ├── CommentaryPanel.tsx     # Streaming AI commentary feed
│   │   ├── GameControls.tsx        # Start, Pause, Reset & Speed controls
│   │   ├── Header.tsx              # Model selector, stats & navigation bar
│   │   ├── CoolingDownBanner.tsx   # Rate-limit backoff countdown timer
│   │   ├── PersonaSettingsModal.tsx# AI persona customization
│   │   ├── PastGamesModal.tsx      # Saved games manager & replay loader
│   │   ├── GameOverModal.tsx       # Victory / draw screen & statistics
│   │   └── ChaturangaLoreModal.tsx # Historical lore & origins modal
│   ├── data/
│   │   └── personas.ts             # Default White & Black AI personas
│   ├── utils/
│   │   ├── audio.ts                # Web Audio API sound synthesizer
│   │   └── storage.ts              # LocalStorage helper for saved games
│   ├── App.tsx                     # Main application container & state manager
│   ├── main.tsx                    # React application entry point
│   ├── index.css                   # Global Tailwind CSS v4 styling
│   └── types.ts                    # TypeScript interfaces & types
├── .env                         # Local environment variables (do not commit)
├── .env.example                 # Example environment template
├── server.ts                    # Express backend server with Gemini SSE streaming
├── vercel.json                  # Vercel deployment & route configuration
├── vite.config.ts               # Vite build configuration
└── package.json                 # Project dependencies and scripts
```

---

## 📜 Available Scripts

- `npm run dev`: Starts the local development server (Express + Vite middleware) on `http://localhost:3000`.
- `npm run build`: Compiles the React SPA into `dist/` and bundles `server.ts` into `dist/server.cjs` via `esbuild`.
- `npm run start`: Launches the compiled production Node server (`node dist/server.cjs`).
- `npm run lint`: Runs TypeScript type validation (`tsc --noEmit`).

---

## 📄 License

Distributed under the Apache-2.0 License. See `LICENSE` for more information.

---

<p center align="center">
  Crafted with ♟️ for Chess enthusiasts and AI explorers.
</p>
