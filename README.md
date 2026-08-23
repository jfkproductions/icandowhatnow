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

### 4. Level 4: Arcade Lightning Round
- Pressure-tests your instincts across three timed rounds before entering the real world.

### 5. Level 5: Entering the Real World Again (Sims World)
- **Single-player 3D life simulator** (React Three Fiber + drei): click-to-walk avatar, zone camera presets, soft dynamic shadows.
- **Career Plaza**: try **5 AI-personalized career trials** (generated from your MBTI + ikigai tags + live job-market data) with per-task timers and gut-check ratings (*Loved it / It's fine / Hated it*).
- **Hobby Park**: 6 hobby activities with passion meters; adopt the one that sticks.
- **Community Center**: 3 escalating conflict encounters; your resolution style (competing/collaborating/compromising/avoiding/accommodating) is classified silently.
- **News Kiosk**: real current-affairs headlines and hot jobs fetched live, matched to your profile, with reactions.
- **Session rules**: visible 60-minute budget (timer pauses during AI generation), quit anytime with full resume, everything auto-saved.

### 6. Level 6: The World Needs You
- Live-news-driven cause cards; allocate **20 Impact Hours** across missions you care about and reject those hitting your dealbreakers — refines the WORLD_NEEDS pillar with evidence.

### 7. Level 7: Ikigai Re-Forge
- The AI council re-audits every ikigai pillar against **all recorded gameplay evidence** from Levels 1–6, producing confidence-scored verdicts. Accept adjustments to update your profile tags directly.

### Synthesis & Purpose Card
- Real-world evidence panel (career ratings, hobby, conflict style, causes funded, reforge verdicts).
- **Export Journey JSON**: download your complete playthrough record including the full event log.

---

## 🤖 Backend Architecture (`api/` folder)

Every AI-backed game feature runs through one agentic endpoint with two interchangeable implementations:

| Deployment | Implementation |
|---|---|
| **Node.js hosting** (Hostinger Node Web App / VPS) | Express route registered from `api/sims-director.ts` (bundled into `dist/server.cjs`). Uses Gemini native tools: **Google Search grounding** (live news/jobs), **Code Execution** (personalized scenario math). |
| **Shared PHP hosting** (Business Web Hosting) | `api/sims-director.php` — same JSON contract, Gemini cURL call, bundled offline fallbacks. Routed via `.htaccess`. |

`POST /api/sims-director` accepts `{ action, userProfile, aiConfig }` where `action ∈ career_trials | conflict | kiosk | world_cards | reforge_audit`. Both implementations validate responses server-side and always degrade gracefully to bundled offline scenario packs — **the full game is playable without any API key**.

Legacy endpoints (`ai-reasoning.php`, `generate-story-dilemma.php`, `personality-dossier-careers.php`, `ai-coach-agentic.php`) follow the same Node + PHP mirror pattern in `api/`.

---

## 🛠️ Verification & Testing
```bash
# Type checking
npm run lint

# Unit test suites (tsx runner)
node node_modules/tsx/dist/cli.mjs src/services/progression.test.ts
node node_modules/tsx/dist/cli.mjs src/services/eventRecorder.test.ts
node node_modules/tsx/dist/cli.mjs src/services/simsDirectorContracts.test.ts
node node_modules/tsx/dist/cli.mjs src/components/level5/useSimsSessionLogic.test.ts
node node_modules/tsx/dist/cli.mjs src/services/mbtiOfficialScoring.test.ts

# Production build verification (also copies api/*.php into dist/api/)
npm run build
```

