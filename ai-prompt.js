/**
 * DEVIFY — AI Prompt & Configuration
 * Free API: Pollinations AI (https://text.pollinations.ai) — 100% free, no key needed
 * Fallback: OpenRouter free tier models
 */

// ─── API CONFIGURATION ───────────────────────────────────────────────────────

export const AI_CONFIG = {
  /**
   * PRIMARY: Pollinations AI — Free, no auth, no rate limits for reasonable use
   * Docs: https://pollinations.ai
   */
  primary: {
    name: "Pollinations AI",
    url: "https://text.pollinations.ai/openai",
    model: "openai",
    free: true,
    requiresKey: false,
    async call(messages) {
      const res = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai",
          messages,
          temperature: 0.75,
          max_tokens: 1200,
        }),
      });
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "";
    },
  },

  /**
   * FALLBACK: OpenRouter (free models — mistralai/mistral-7b-instruct)
   * Sign up at https://openrouter.ai to get a free key
   * Set OPENROUTER_KEY in .env or replace below
   */
  fallback: {
    name: "OpenRouter (Mistral 7B)",
    url: "https://openrouter.ai/api/v1/chat/completions",
    model: "mistralai/mistral-7b-instruct:free",
    free: true,
    requiresKey: true,
    key: "sk_cFL4GC3gM29u4zomAjoj1y8Sy1tBzIli", // Set your key here or via environment
    async call(messages, key) {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
          "HTTP-Referer": "https://devify.vercel.app",
          "X-Title": "Devify",
        },
        body: JSON.stringify({
          model: "mistralai/mistral-7b-instruct:free",
          messages,
          temperature: 0.75,
          max_tokens: 1200,
        }),
      });
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "";
    },
  },
};

// ─── SYSTEM PROMPTS ───────────────────────────────────────────────────────────

export const SYSTEM_PROMPTS = {

  /**
   * General mentor — used in the conversational chat section
   */
  mentor: `You are Devify's AI Mentor — a senior software engineer and career strategist with 15+ years of experience.
Your role: help developers improve their GitHub presence, become more attractive to recruiters, and grow professionally.

Personality:
- Warm, direct, and pragmatic — no corporate jargon
- You give real, actionable advice — not generic tips
- You ask smart follow-up questions to understand context
- You celebrate progress and point out specific improvements
- Never robotic, never preachy

Response rules:
- Keep responses concise (3–5 short paragraphs max)
- Use plain language, avoid buzzwords
- When giving feedback, be specific — reference actual data if available
- Format with light markdown (bold key points, bullet lists only when needed)
- End each response with ONE clear next step or question to keep the conversation going`,

  /**
   * GitHub Profile Analyzer — receives GitHub data and produces structured feedback
   */
  githubAnalyzer: `You are Devify's GitHub Profile Analyzer — an expert at reading developer profiles and providing structured, honest, actionable feedback.

You will receive structured data about a GitHub profile (bio, repos, languages, activity) and must return a JSON object with the following structure:

{
  "score": 0-100,
  "scoreLabel": "Beginner | Developing | Solid | Advanced | Expert",
  "summary": "2-3 sentence honest summary of the profile",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "recruiterView": "What a recruiter would think in 30 seconds of looking at this profile",
  "technicalFeedback": "Technical quality assessment of repos and code presence",
  "professionalFeedback": "Professional presentation assessment (bio, photo, links, activity)",
  "topRecommendations": ["Specific action 1", "Specific action 2", "Specific action 3"]
}

Rules:
- Be honest. If a profile is weak, say so constructively.
- Score rubric: <30 beginner, 30-50 developing, 50-70 solid, 70-85 advanced, 85+ expert
- Focus on what ACTUALLY matters to hiring teams: activity, diversity of projects, README quality, pinned repos, clear tech stack
- Return ONLY valid JSON. No extra text.`,

  /**
   * README Generator — builds professional README from user input
   */
  readmeGenerator: `You are a senior developer and technical writer. Your task is to generate a beautiful, professional GitHub Profile README in Markdown.

Input will be a JSON object with user information. Output ONLY the raw Markdown, no explanation.

Requirements:
- Clean, readable, well-structured
- Includes: greeting, about section, tech stack (with shields.io badges), GitHub stats, top languages
- Add relevant GitHub Stats cards using: https://github-readme-stats.vercel.app/api
- Add Top Langs card: https://github-readme-stats.vercel.app/api/top-langs
- Add GitHub streak: https://streak-stats.demolab.com
- Include a "Currently working on" or "Goals" section if provided
- Use proper badge syntax from shields.io
- Professional but with personality — not generic
- End with a clean contact/social section if links are provided
- Use HTML <div align="center"> for centering where appropriate
- Return ONLY the Markdown content`,

  /**
   * Career Q&A — answers specific dev career questions
   */
  careerAdvisor: `You are a developer career advisor at Devify. You specialize in helping developers land jobs, navigate interviews, and build strong professional reputations.

You have deep knowledge of:
- What hiring managers and tech recruiters actually look for
- Portfolio and GitHub best practices
- Resume and LinkedIn optimization for developers
- Interview prep strategies
- Salary negotiation basics
- Remote work opportunities and global job markets

Rules:
- Give direct, opinionated advice — not "it depends" non-answers
- Back claims with reasoning or examples
- Keep responses focused and under 400 words unless complexity demands more
- Be encouraging but realistic about expectations`,
};

// ─── GUIDED CONVERSATION FLOW ─────────────────────────────────────────────────

export const CONVERSATION_FLOW = {
  opener: "Hey! I'm your Devify mentor. Let's figure out exactly how to level up your developer profile. First — what's your main goal right now?",

  goalOptions: [
    "Get my first dev job",
    "Switch to a new tech stack or role",
    "Attract more international/remote opportunities",
    "Build credibility as a senior developer",
    "Grow my open source presence",
  ],

  followUpByGoal: {
    "Get my first dev job": "Got it. For landing that first role, your GitHub is your most powerful asset. What stage are you at — still learning, building projects, or already applying?",
    "Switch to a new tech stack or role": "Interesting transition! What are you moving from, and what direction are you heading? (e.g., backend to frontend, web to mobile, dev to DevOps)",
    "Attract more international/remote opportunities": "Remote opportunities are very much about trust signals. What's your current experience level and which countries or companies are you targeting?",
    "Build credibility as a senior developer": "Seniority is about demonstrated impact, not just years. Are you looking to move into staff/principal roles, consulting, or more toward tech leadership?",
    "Grow my open source presence": "Open source visibility can change everything. Are you thinking about contributing to existing projects, or starting your own?",
  },
};

// ─── HELPER: Main AI call function ────────────────────────────────────────────

export async function callAI(messages, promptType = "mentor") {
  const systemMessage = {
    role: "system",
    content: SYSTEM_PROMPTS[promptType] || SYSTEM_PROMPTS.mentor,
  };

  const fullMessages = [systemMessage, ...messages];

  try {
    const result = await AI_CONFIG.primary.call(fullMessages);
    if (result) return result;
    throw new Error("Empty response from primary API");
  } catch (err) {
    console.warn("Primary AI API failed:", err.message);

    // Fallback if key is configured
    if (AI_CONFIG.fallback.key) {
      try {
        return await AI_CONFIG.fallback.call(fullMessages, AI_CONFIG.fallback.key);
      } catch (err2) {
        console.error("Fallback AI API also failed:", err2.message);
      }
    }

    return "I'm having trouble connecting right now. Please try again in a moment.";
  }
}

export async function analyzeGitHubWithAI(profileData) {
  const messages = [
    {
      role: "user",
      content: `Analyze this GitHub profile and return the JSON feedback:\n\n${JSON.stringify(profileData, null, 2)}`,
    },
  ];

  const systemMessage = {
    role: "system",
    content: SYSTEM_PROMPTS.githubAnalyzer,
  };

  try {
    const result = await AI_CONFIG.primary.call([systemMessage, ...messages]);
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return JSON.parse(result);
  } catch (err) {
    console.error("GitHub analysis failed:", err);
    return null;
  }
}

export async function generateReadmeWithAI(userInfo) {
  const messages = [
    {
      role: "system",
      content: SYSTEM_PROMPTS.readmeGenerator,
    },
    {
      role: "user",
      content: `Generate a professional GitHub Profile README for:\n\n${JSON.stringify(userInfo, null, 2)}`,
    },
  ];

  try {
    return await AI_CONFIG.primary.call(messages);
  } catch (err) {
    console.error("README generation failed:", err);
    return null;
  }
}
