# Content Repurposing Studio

> **One piece of content. Multiple possibilities.**

Content Repurposing Studio is a minimalist, AI-powered writing web application that helps writers, marketers, freelancers, and content creators turn one long-form piece of content into platform-specific drafts — without sounding copy-pasted.

Paste a blog post, newsletter, article, or rough notes once, choose the platforms and writing tone you want, and generate editable drafts tailored for **LinkedIn**, **X (Twitter)**, **Instagram**, **Facebook**, and **Email Newsletters**.

---

## Problem Statement

Writing thoughtful long-form content takes real time and energy. Too often, creators publish a piece once, share a quick link, and then feel pressured to invent brand-new ideas from scratch the next day.

Rewriting the same piece for five different platforms by hand is repetitive, while blindly copying and pasting the same block of text ignores how readers behave on each platform. **Content Repurposing Studio** solves that by preserving your core message and facts while adapting the structure, pacing, length, and tone to each channel.

---

## Key Features

- **Distraction-free writing workspace** with live word count, character count, input validation, and a generous 20,000-character limit.
- **Multi-platform adaptation** with dedicated writing guidelines for:
  - **LinkedIn** (clear opening hook, readable paragraphs, takeaway, natural CTA)
  - **X (Twitter)** (concise post or numbered thread with zero filler)
  - **Instagram** (engaging opener, airy spacing, CTA, optional relevant hashtags)
  - **Facebook** (warm, conversational community style)
  - **Email Newsletter** (subject line, personalized intro, structured body, sign-off)
- **8 writing tones**: Professional, Conversational, Witty, Educational, Persuasive, Storytelling, Friendly, and Thought-provoking.
- **Optional custom instructions** to steer style, audience, or formatting rules.
- **Accuracy-first AI prompting** that preserves your original meaning and explicitly instructs the model not to invent statistics, quotes, testimonials, or facts.
- **Editable outputs** with one-click copy (plus confirmation) and live platform character counts (including per-post thread tracking for X).
- **Individual regeneration** so you can rewrite one platform draft without touching the others.
- **Local content history** saved automatically in your browser (`localStorage`) — reopen past drafts, keep your edits, delete individual entries, or clear all history with confirmation.
- **Clear sample layout preview** strictly labeled as non-AI demo text so you can explore the interface before configuring an API key.
- **Secure server-side AI integration** that keeps your API key off the browser and handles missing keys, invalid keys, rate limits, and malformed responses honestly.
- **Responsive editorial UI** designed for desktop, laptop, tablet, and mobile.

---

## Screenshots

> Add your own screenshots here after running the app locally or deploying it.

- **Desktop Workspace:** `![Desktop Workspace](docs/screenshots/desktop-workspace.png)` *(placeholder)*
- **Generated Drafts & Editing:** `![Generated Drafts](docs/screenshots/generated-drafts.png)` *(placeholder)*
- **Content History Drawer:** `![History Drawer](docs/screenshots/history-drawer.png)` *(placeholder)*
- **Mobile View:** `![Mobile View](docs/screenshots/mobile-view.png)` *(placeholder)*

---

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Framework | Next.js (App Router) | Combines the React frontend and secure server-side API routes in one project |
| Language | TypeScript | Catches bugs early and keeps data shapes clear |
| Styling | Tailwind CSS | Clean, minimal, responsive editorial interface |
| Font | Inter (`next/font/google`) | Highly readable modern typography |
| Icons | Lucide React | Simple, consistent line icons |
| AI Provider | Google Gemini (`@google/genai`) | Generates structured JSON drafts tailored per platform |
| Validation | Zod | Validates both incoming user requests and AI responses |
| Storage | Browser `localStorage` | Stores content history locally without needing a database |
| Hosting | Vercel (recommended) | Seamless hosting for both the UI and server-side API routes |

---

## How the Application Works

1. You paste your source text into the workspace and select one or more platforms, a tone, and optional instructions.
2. When you click **Generate Content**, the browser sends your request to a secure server-side endpoint (`src/app/api/generate/route.ts`).
3. The server validates your request, attaches your secret `GEMINI_API_KEY` from environment variables, and sends a structured prompt to Google Gemini.
4. Gemini returns structured JSON containing one draft per selected platform.
5. The server verifies that every requested platform is present and valid before returning the drafts to your browser.
6. Your browser displays editable drafts and saves the generation to `localStorage` so you can revisit it in **History**.

> **Provider architecture:** The AI logic lives behind a small interface in `src/services/ai/`, making it straightforward to add another provider (such as OpenAI or Anthropic) in the future without changing the UI.

> **Privacy note:** Your API key stays strictly on the server and is never sent to the browser. Your history stays inside your own browser. Text you submit is sent to Google Gemini only when you click **Generate Content** or **Regenerate**.

---

## Project Structure

```text
content-repurposing-studio/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── generate/route.ts   # Secure server endpoint calling Gemini
│   │   │   └── status/route.ts     # Checks whether AI is configured (no key exposed)
│   │   ├── globals.css             # Design tokens and base styles
│   │   ├── icon.svg                # Minimal geometric favicon
│   │   ├── layout.tsx              # Page metadata and Inter font setup
│   │   └── page.tsx                # Main entry page
│   ├── components/                 # Header, Input, Selectors, Results, History, Settings
│   ├── hooks/                      # localStorage history hook
│   ├── services/
│   │   ├── apiClient.ts            # Browser-to-server request helper
│   │   └── ai/                     # Provider interface, prompts, and Gemini adapter
│   ├── types/                      # Shared TypeScript interfaces
│   └── utils/                      # Constants, counters, and Zod validation schemas
├── .env.example                    # Template for required environment variables
├── .gitignore                      # Keeps secrets and build artifacts out of Git
├── LICENSE                         # MIT License
├── package.json                    # Scripts and dependencies
└── README.md                       # Project documentation
```

---

## Local Installation Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) version `20.9` or newer (includes `npm`)
- [Git](https://git-scm.com/)
- A free or paid **Google Gemini API key**

### 1. Clone the repository
```bash
git clone https://github.com/surajt17/content-repurposing-studio.git
cd content-repurposing-studio
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy the example environment file to create your private `.env.local` file:

- **macOS / Linux:**
  ```bash
  cp .env.example .env.local
  ```
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env.local
  ```

Open `.env.local` and fill in your key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

> **Security reminder:** `.env.local` is already listed in `.gitignore`. Never commit it or paste your real API key into chat, code, or GitHub.

---

## AI API Setup Instructions (Google Gemini)

1. Visit [Google AI Studio](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API key** and copy the generated key.
3. Paste that key as the value of `GEMINI_API_KEY` inside your `.env.local` file.
4. Leave `GEMINI_MODEL` set to `gemini-3.5-flash-lite` (or update it to another Gemini model available in your AI Studio account).
5. Restart the development server after saving `.env.local`.

You can click **Settings** in the app header anytime to confirm whether Gemini is connected.

---

## How to Run the Application

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other useful commands
- `npm run typecheck` — Checks TypeScript types across the project.
- `npm run lint` — Runs ESLint code quality checks.
- `npm run build` — Creates an optimized production build (same check Vercel runs).
- `npm run start` — Runs the production build locally after `npm run build`.

---

## Deployment Instructions (Vercel)

Because this app includes server-side API routes (`/api/generate` and `/api/status`), deploy it to a platform that supports server functions — **Vercel** is the simplest choice:

1. Push your code to a GitHub repository named `content-repurposing-studio` (make sure `.env.local` is **not** committed).
2. Go to [Vercel](https://vercel.com/) and sign in with GitHub.
3. Click **Add New → Project** and import `content-repurposing-studio`.
4. Leave the Framework Preset as **Next.js** (Vercel detects it automatically).
5. Expand **Environment Variables** and add:
   - `GEMINI_API_KEY` = your real Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` *(optional)*
6. Click **Deploy**.
7. Once live, open the deployed URL, click **Settings** in the header to verify it says **Google Gemini is connected**, paste a short sample post, and click **Generate Content**.

### Troubleshooting deployment
- **"AI API key not configured yet" on live site:** Add `GEMINI_API_KEY` in **Vercel Project → Settings → Environment Variables**, then trigger a **Redeploy**.
- **"Rate limit or quota reached":** Check your project's rate limits in Google AI Studio.
- **Model not found:** Update `GEMINI_MODEL` in Vercel environment variables to a current model enabled in your AI Studio account and redeploy.

---

## Future Roadmap

These features are intentionally kept out of v1 so the first version stays fast and focused:

- Custom brand voice profiles
- Multiple AI model providers (OpenAI, Anthropic, etc.)
- Export to Markdown and PDF
- Reusable content templates
- Additional social platforms
- Content quality scoring & readability checks
- SEO optimization suggestions
- Team workspaces, cloud sync, and user accounts
- Subscription plans

---

## Contributing

Contributions, bug reports, and small UX improvements are welcome!

1. Fork the repository.
2. Create a new branch (`git checkout -b improve-platform-prompt`).
3. Make your changes and run `npm run lint`, `npm run typecheck`, and `npm run build`.
4. Commit with a clear message and open a Pull Request.

Never include real API keys or `.env.local` files in pull requests.

---

## License

This project is licensed under the **MIT License**. See [LICENSE](./LICENSE) for details.
