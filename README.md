# Devify 🚀

> **AI-powered GitHub profile mentor** — Transform your GitHub into a portfolio that speaks for you.

---

## What is Devify?

Devify analyzes your GitHub profile with AI, gives honest feedback on what you're doing well and what's holding you back, and provides tools to help you present your skills professionally.

**It's not just an analyzer — it's a mentor.**

---

## Features

| Feature | Description |
|---|---|
| 🔍 GitHub Analysis | AI reads your repos, bio, languages, activity and gives a score + feedback |
| 💬 AI Mentor Chat | Career conversations tailored to your goals and stack |
| 📝 README Generator | Professional GitHub profile README with typing animation |
| 🐍 GitHub Snake Guide | Step-by-step commit animation setup |
| 🏷️ Badge Collections | Copy-paste shields.io badges for your stack |
| 📊 Stats Cards | GitHub stats widgets ready to embed |
| 📚 Recruiter Guides | Real insights on what hiring teams actually care about |

---

## Tech Stack

- **Frontend**: Pure HTML + CSS + JavaScript (ES Modules)
- **AI API**: [Pollinations AI](https://pollinations.ai) — 100% free, no API key required
- **GitHub Data**: [GitHub REST API](https://docs.github.com/en/rest) — public endpoints, no auth
- **Hosting**: [Vercel](https://vercel.com) — free tier
- **Fonts**: Sora + DM Sans + JetBrains Mono (Google Fonts)

---

## Project Structure

```
devify/
├── index.html              # Main site (SPA with section navigation)
├── vercel.json             # Vercel deployment config
├── ai-prompt.js            # 🤖 AI configuration, system prompts, API calls
├── css/
│   └── style.css           # Full design system + responsive styles
└── js/
    ├── app.js              # Main app logic (nav, chat, analysis, tools)
    └── github.js           # GitHub API utilities
```

---

## AI Configuration (`ai-prompt.js`)

This is the core AI file. It contains:

### System Prompts
- **`mentor`** — Conversational career mentor voice
- **`githubAnalyzer`** — Structured JSON feedback on GitHub profiles
- **`readmeGenerator`** — Professional README in Markdown
- **`careerAdvisor`** — Career Q&A specialist

### API Setup
- **Primary**: [Pollinations AI](https://text.pollinations.ai) — Free, no auth, no rate limits (reasonable use)
- **Fallback**: [OpenRouter](https://openrouter.ai) — Mistral 7B free tier (requires free account)

### Functions
```js
callAI(messages, promptType)        // General AI call
analyzeGitHubWithAI(profileData)    // Returns structured JSON analysis
generateReadmeWithAI(userInfo)      // Returns README markdown
```

---

## Deploy to Vercel

```bash
# Option 1: Vercel CLI
npm i -g vercel
vercel

# Option 2: GitHub → vercel.com → Import Repository
# Just import and deploy — zero config needed
```

---

## Local Development

No build step required. Just open with a local server:

```bash
# Python
python -m http.server 3000

# Node
npx serve .

# VS Code
# Use the "Live Server" extension
```

Then open `http://localhost:3000`

---

## Customization

### Want to use a different AI?

Open `ai-prompt.js` and modify `AI_CONFIG.primary.call()`. The interface expects:
- Input: `messages` array with `{role, content}` objects
- Output: Response text string

### Want to change the system prompts?

Edit the `SYSTEM_PROMPTS` object in `ai-prompt.js`. Each key maps to a different feature.

---

## Notes

- No backend, no database, no cookies
- GitHub API has a rate limit of 60 requests/hour per IP (unauthenticated)
- All AI calls are client-side — no data sent to Devify servers
- Works on all modern browsers

---

## License

MIT — Use freely, build on top of it, share what you create.
