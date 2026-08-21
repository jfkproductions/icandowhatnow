# Ikigai & Personality Discovery Game (`i can do what now`)

An AI-first personal discovery experience combining **Ikigai Career Synthesis** with the **ETH Zurich SPCL MBTI-in-Thoughts** cognitive framework.

---

## 🚀 How to Start the App (Frontend + Backend)

The app architecture runs a **secure Node.js/Express backend proxy** (`server.ts`) that manages AI API calls without exposing keys to the browser, while serving the **Vite + React 19 frontend**.

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **bun**

### 2. Environment Configuration (`.env`)
Create or edit your `.env` file in the project root:
```ini
# Required for Gemini AI (Quotes and whitespace are automatically sanitized)
GEMINI_API_KEY="your_gemini_api_key_here"

# Application URL
APP_URL="http://localhost:3000"
```
> 🔒 **Security Note**: Your `GEMINI_API_KEY` is kept strictly on the backend and is never exposed in client bundles or network responses.

---

### 3. Starting the Application

#### 🌟 Option A: One-Click Launcher (Windows)
Double-click **`start.bat`** in the project root folder. It will:
1. Verify `.env` configuration.
2. Launch the unified backend and frontend server.
3. Automatically open `http://localhost:3000` in your default browser.

---

#### 💻 Option B: Development Mode (Unified Backend + Frontend Hot Reload)
Run the following command in your terminal:
```bash
npm install
npm run start:all
```
*(Or `npm run dev`)*

This starts `server.ts` with Vite development middleware on **`http://localhost:3000`** with real-time hot module replacement (HMR).

---

#### 🌐 Option C: Production Mode (Hostinger / VPS / Cloud Hosting)
For deploying to production or hosting providers that support Node.js:

1. **Build the production bundle:**
   ```bash
   npm run build
   ```
   This generates the optimized client assets in `dist/` and compiles the standalone backend server into `dist/server.cjs`.

2. **Start the production server:**
   ```bash
   npm run start:prod
   ```
   *(Or `node dist/server.cjs`)*

---

## 🎮 Key Features & Game Modes

### 1. Level 1: Dual-Format Personality Quest
- **Story Mode**: Interactive D&D-style decision encounters with live AI Dungeon Master reasoning.
- **Verification Mode**: Official 60-question 16Personalities assessment with 100% local psychometric scoring.
- **3-Style Priming Switcher**: Switch between *Implicit* (rich traits), *Explicit* (MBTI roleplay), and *Minimal* (role tags).
- **5D Trait Stability Matrix**: Real-time continuous polar gauges ($E/I$, $N/S$, $T/F$, $J/P$, $A/T$) with confidence ribbons.

### 2. Level 2: Ikigai Compass Sorting
- Rapid card sorting across the 4 Ikigai pillars: **What You Love**, **What You're Good At**, **What Pays**, and **What the World Needs**.
- Interactive 3D Ikigai diagram & anti-burnout dealbreakers.

### 3. Level 3: Multi-Agent AI Council & Career Synthesis
- **Multi-Agent AI Council**: Summon a 3-agent advisory board (**Valen ENTJ**, **Dr. Kaelen INTP**, **Lyra ENFP**) using ETH Zurich collaboration protocols:
  - *Self-Reflective Scratchpad* (Private thought buffering $\rightarrow$ consensus).
  - *Shared Blackboard* (Multi-turn decentralized debate).
  - *Majority Voting* (Independent vote casting).
- **Agentic Career Coach**: Talking head avatar with real-time lip-sync, RAG document search, tool chaining, and safety gatekeeping.

---

## 🛠️ Verification & Testing
```bash
# Type checking
npm run lint

# Official MBTI scoring unit test suite
node node_modules/tsx/dist/cli.mjs src/services/mbtiOfficialScoring.test.ts

# Production build verification
npm run build
```

