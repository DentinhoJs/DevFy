/**
 * DEVIFY — Main Application
 * Handles: navbar, section navigation, GitHub analysis, chat, README gen
 */

import { callAI, analyzeGitHubWithAI, generateReadmeWithAI, CONVERSATION_FLOW } from '../ai-prompt.js';
import { fetchGitHubProfile, LANGUAGE_COLORS } from './github.js';

// ─── STATE ────────────────────────────────────────────────────────────────────
const state = {
  activeSection: 'home',
  githubData: null,
  analysisResult: null,
  chatHistory: [],
  chatInitialized: false,
  isLoading: false,
};

// ─── DOM REFS ─────────────────────────────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const navLinks = $$('.nav-link');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Mobile menu
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  // Nav link active state (SPA-style sections)
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.section;
      if (target) {
        e.preventDefault();
        navigateTo(target);
        // Close mobile menu
        hamburger?.classList.remove('open');
        mobileMenu?.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  });
}

// ─── SECTION NAVIGATION ───────────────────────────────────────────────────────
function navigateTo(sectionId) {
  const sections = $$('.page-section');
  sections.forEach(s => {
    s.classList.toggle('active', s.id === sectionId);
    s.style.display = s.id === sectionId ? 'block' : 'none';
  });

  $$('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.section === sectionId);
  });

  state.activeSection = sectionId;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Lazy init sections
  if (sectionId === 'chat' && !state.chatInitialized) initChat();
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function toast(message, type = 'info') {
  const icons = { success: '✓', error: '✗', info: 'ℹ' };
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

// ─── GITHUB ANALYSIS ──────────────────────────────────────────────────────────
function initAnalysis() {
  const form = $('#analysisForm');
  const input = $('#githubInput');
  const resultSection = $('#analysisResult');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = input.value.trim().replace(/^@/, '');
    if (!username) return;
    await runAnalysis(username, resultSection);
  });
}

async function runAnalysis(username, container) {
  container.innerHTML = renderAnalysisLoading();
  container.style.display = 'block';
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });

  try {
    // Fetch GitHub data
    const profileData = await fetchGitHubProfile(username);
    state.githubData = profileData;

    // Analyze with AI
    const analysis = await analyzeGitHubWithAI(profileData);
    state.analysisResult = analysis;

    if (analysis) {
      container.innerHTML = renderAnalysisResult(profileData, analysis);
      initScoreAnimation(analysis.score);
    } else {
      container.innerHTML = renderAnalysisBasic(profileData);
    }
  } catch (err) {
    container.innerHTML = `
      <div class="card" style="text-align:center;padding:3rem;">
        <div style="font-size:2.5rem;margin-bottom:1rem;">⚠️</div>
        <p style="color:var(--gray-300)">${err.message}</p>
      </div>
    `;
    toast(err.message, 'error');
  }
}

function renderAnalysisLoading() {
  return `
    <div class="card" style="text-align:center;padding:3rem;">
      <div class="spinner" style="margin:0 auto 1.5rem;width:40px;height:40px;border-width:3px;"></div>
      <p style="color:var(--cyan);font-family:var(--font-mono);font-size:0.85rem;">Analyzing GitHub profile...</p>
      <p style="color:var(--gray-500);font-size:0.8rem;margin-top:0.5rem;">Fetching repos, activity, and running AI analysis</p>
    </div>
  `;
}

function renderAnalysisResult(data, ai) {
  const { profile, repos, languages, activity } = data;
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (ai.score / 100) * circumference;

  const langBadges = languages.slice(0, 6).map(({ lang }) => {
    const color = LANGUAGE_COLORS[lang] || '#888';
    return `<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,0.06);border-radius:100px;padding:3px 10px;font-size:0.72rem;font-family:var(--font-mono);">
      <span style="width:7px;height:7px;border-radius:50%;background:${color};flex-shrink:0;"></span>${lang}
    </span>`;
  }).join('');

  return `
    <div style="display:grid;gap:1.5rem;">
      <!-- Profile Card -->
      <div class="card" style="display:flex;gap:2rem;align-items:flex-start;flex-wrap:wrap;">
        <img src="${profile.avatar}" alt="${profile.login}" 
             style="width:80px;height:80px;border-radius:50%;border:2px solid rgba(0,212,255,0.3);flex-shrink:0;">
        <div style="flex:1;min-width:200px;">
          <h3 style="font-family:var(--font-display);font-size:1.3rem;font-weight:700;">${profile.name || profile.login}</h3>
          <p style="color:var(--cyan);font-family:var(--font-mono);font-size:0.8rem;margin:0.2rem 0 0.75rem;">@${profile.login}</p>
          ${profile.bio ? `<p style="color:var(--gray-300);font-size:0.9rem;margin-bottom:0.75rem;">${profile.bio}</p>` : '<p style="color:var(--gray-500);font-size:0.85rem;margin-bottom:0.75rem;font-style:italic;">No bio — missing opportunity!</p>'}
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">${langBadges}</div>
        </div>
        <!-- Score Ring -->
        <div style="text-align:center;flex-shrink:0;">
          <div class="score-ring" style="width:110px;height:110px;margin:0 auto;">
            <svg viewBox="0 0 120 120">
              <circle class="score-ring-bg" cx="60" cy="60" r="52"/>
              <circle class="score-ring-fill" cx="60" cy="60" r="52"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${circumference}"
                id="scoreCircle"
                style="--target-offset:${offset}"/>
            </svg>
            <div class="score-number" id="scoreNum">0</div>
          </div>
          <p style="font-size:0.75rem;color:var(--gray-400);margin-top:0.5rem;font-weight:600;">${ai.scoreLabel}</p>
        </div>
      </div>

      <!-- Stats Row -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:1rem;">
        ${[
          ['📦', repos.total, 'Repositories'],
          ['⭐', repos.totalStars, 'Total Stars'],
          ['👥', profile.followers, 'Followers'],
          ['🔧', repos.originalRepos, 'Original Repos'],
          ['⚡', activity.totalEventsLast30d, 'Events (30d)'],
        ].map(([icon, val, label]) => `
          <div class="card" style="text-align:center;padding:1.25rem;">
            <div style="font-size:1.4rem;margin-bottom:0.3rem;">${icon}</div>
            <div style="font-family:var(--font-display);font-size:1.5rem;font-weight:700;color:var(--cyan);">${val ?? 0}</div>
            <div style="font-size:0.75rem;color:var(--gray-500);">${label}</div>
          </div>
        `).join('')}
      </div>

      <!-- AI Feedback -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
        <div class="card">
          <h4 style="font-family:var(--font-display);font-weight:700;margin-bottom:1rem;color:var(--cyan);font-size:0.9rem;letter-spacing:0.05em;text-transform:uppercase;">✅ Strengths</h4>
          ${ai.strengths.map(s => `<p style="font-size:0.875rem;color:var(--gray-300);margin-bottom:0.5rem;padding-left:1rem;border-left:2px solid rgba(0,212,255,0.3);">• ${s}</p>`).join('')}
        </div>
        <div class="card">
          <h4 style="font-family:var(--font-display);font-weight:700;margin-bottom:1rem;color:#fbbf24;font-size:0.9rem;letter-spacing:0.05em;text-transform:uppercase;">🎯 Improvements</h4>
          ${ai.improvements.map(i => `<p style="font-size:0.875rem;color:var(--gray-300);margin-bottom:0.5rem;padding-left:1rem;border-left:2px solid rgba(251,191,36,0.3);">• ${i}</p>`).join('')}
        </div>
      </div>

      <!-- Recruiter View -->
      <div class="card" style="border-color:rgba(0,212,255,0.15);">
        <h4 style="font-family:var(--font-display);font-weight:700;margin-bottom:0.75rem;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.05em;">👔 Recruiter's 30-Second View</h4>
        <p style="color:var(--gray-300);font-size:0.9rem;line-height:1.7;font-style:italic;">"${ai.recruiterView}"</p>
      </div>

      <!-- Actions -->
      <div style="display:flex;gap:1rem;flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="navigateTo('chat')">💬 Chat with AI Mentor</button>
        <button class="btn btn-ghost" onclick="navigateTo('tools')">🛠️ Generate README</button>
      </div>
    </div>
  `;
}

function renderAnalysisBasic(data) {
  const { profile, repos } = data;
  return `
    <div class="card">
      <div style="display:flex;gap:1rem;align-items:center;margin-bottom:1.5rem;">
        <img src="${profile.avatar}" style="width:60px;height:60px;border-radius:50%;">
        <div>
          <h3 style="font-family:var(--font-display);font-weight:700;">${profile.name || profile.login}</h3>
          <p style="color:var(--gray-400);font-size:0.85rem;">@${profile.login} · ${repos.total} repos · ${profile.followers} followers</p>
        </div>
      </div>
      <p style="color:var(--gray-300);">AI analysis temporarily unavailable. Profile fetched successfully.</p>
    </div>
  `;
}

function initScoreAnimation(score) {
  const circle = document.getElementById('scoreCircle');
  const numEl = document.getElementById('scoreNum');
  if (!circle || !numEl) return;

  const circumference = 2 * Math.PI * 52;
  const targetOffset = circumference - (score / 100) * circumference;

  requestAnimationFrame(() => {
    circle.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
    circle.style.strokeDashoffset = targetOffset;
  });

  let current = 0;
  const step = score / 60;
  const counter = setInterval(() => {
    current = Math.min(current + step, score);
    numEl.textContent = Math.round(current);
    if (current >= score) clearInterval(counter);
  }, 16);
}

// ─── CHAT ─────────────────────────────────────────────────────────────────────
function initChat() {
  state.chatInitialized = true;
  const messages = $('#chatMessages');
  const input = $('#chatInput');
  const sendBtn = $('#chatSend');
  const quickReplies = $$('.quick-reply');

  // Opener message
  appendChatMsg('ai', CONVERSATION_FLOW.opener);

  // Show goal quick replies
  setTimeout(() => {
    const qr = document.getElementById('quickReplies');
    if (qr) qr.style.display = 'flex';
  }, 600);

  // Send handlers
  sendBtn?.addEventListener('click', handleChatSend);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChatSend();
    }
  });

  quickReplies.forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.textContent;
      appendChatMsg('user', text);
      btn.closest('#quickReplies').style.display = 'none';
      sendToChatAI(text);
    });
  });

  // Auto-resize textarea
  input?.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  });
}

async function handleChatSend() {
  const input = $('#chatInput');
  const text = input?.value.trim();
  if (!text || state.isLoading) return;
  input.value = '';
  input.style.height = 'auto';
  appendChatMsg('user', text);
  await sendToChatAI(text);
}

async function sendToChatAI(userText) {
  const sendBtn = $('#chatSend');
  state.isLoading = true;
  if (sendBtn) sendBtn.disabled = true;

  state.chatHistory.push({ role: 'user', content: userText });

  // Show typing indicator
  const typingId = 'typing-' + Date.now();
  appendChatMsg('ai', '...', typingId);

  try {
    // Include GitHub context if available
    let contextualMessages = [...state.chatHistory];
    if (state.githubData && state.chatHistory.length <= 3) {
      const githubCtx = `[Context: The user's GitHub profile @${state.githubData.profile.login} has ${state.githubData.repos.total} repos, ${state.githubData.repos.totalStars} stars, and top languages: ${state.githubData.languages.map(l => l.lang).join(', ')}]`;
      contextualMessages = [{ role: 'user', content: githubCtx }, ...contextualMessages];
    }

    const response = await callAI(contextualMessages, 'mentor');
    state.chatHistory.push({ role: 'assistant', content: response });

    // Replace typing indicator
    const typingEl = document.getElementById(typingId);
    if (typingEl) {
      const bubble = typingEl.querySelector('.msg-bubble');
      if (bubble) bubble.innerHTML = formatChatText(response);
    }
  } catch (err) {
    const typingEl = document.getElementById(typingId);
    if (typingEl) {
      const bubble = typingEl.querySelector('.msg-bubble');
      if (bubble) bubble.textContent = 'Sorry, I had trouble responding. Please try again.';
    }
  } finally {
    state.isLoading = false;
    if (sendBtn) sendBtn.disabled = false;
    $('#chatInput')?.focus();
  }
}

function appendChatMsg(role, text, id = null) {
  const messages = $('#chatMessages');
  if (!messages) return;

  const msgEl = document.createElement('div');
  msgEl.className = `chat-msg ${role}`;
  if (id) msgEl.id = id;

  const isTyping = text === '...';
  msgEl.innerHTML = `
    ${role === 'ai' ? `<div class="chat-avatar" style="width:32px;height:32px;font-size:0.8rem;flex-shrink:0;">🤖</div>` : ''}
    <div class="msg-bubble">${isTyping ? renderTypingDots() : formatChatText(text)}</div>
  `;

  messages.appendChild(msgEl);
  messages.scrollTop = messages.scrollHeight;
}

function renderTypingDots() {
  return `<span style="display:inline-flex;gap:4px;align-items:center;height:1em;">
    ${[0,0.2,0.4].map(d => `<span style="width:5px;height:5px;border-radius:50%;background:var(--gray-400);animation:pulse 1.2s ${d}s infinite;display:inline-block;"></span>`).join('')}
  </span>`;
}

function formatChatText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, `<code style="font-family:var(--font-mono);background:rgba(0,212,255,0.1);padding:1px 5px;border-radius:3px;font-size:0.85em;">$1</code>`)
    .replace(/\n/g, '<br>');
}

// ─── README GENERATOR ─────────────────────────────────────────────────────────
function initReadmeGenerator() {
  const form = $('#readmeForm');
  const output = $('#readmeOutput');
  const copyBtn = $('#copyReadme');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    
    output.innerHTML = `<div class="typewriter-content"><div class="spinner" style="margin:2rem auto;"></div></div>`;

    try {
      const readme = await generateReadmeWithAI(data);
      if (readme) {
        animateTypewriter(output, readme);
        if (copyBtn) {
          copyBtn.style.display = 'inline-flex';
          copyBtn.onclick = () => {
            navigator.clipboard.writeText(readme);
            toast('README copied to clipboard!', 'success');
          };
        }
      } else {
        output.innerHTML = `<div class="typewriter-content" style="color:var(--gray-500);">Failed to generate. Check API connection.</div>`;
      }
    } catch (err) {
      output.innerHTML = `<div class="typewriter-content" style="color:var(--gray-500);">Error: ${err.message}</div>`;
    }
  });
}

function animateTypewriter(container, text) {
  let i = 0;
  const content = document.createElement('div');
  content.className = 'typewriter-content';
  container.innerHTML = '';
  container.appendChild(content);

  const cursor = document.createElement('span');
  cursor.className = 'typewriter-cursor';
  content.appendChild(cursor);

  const speed = Math.max(8, 25 - text.length / 200);

  const type = () => {
    if (i < text.length) {
      cursor.insertAdjacentText('beforebegin', text[i]);
      i++;
      container.scrollTop = container.scrollHeight;
      setTimeout(type, speed);
    }
  };
  type();
}

// ─── GLOBAL EXPOSE ────────────────────────────────────────────────────────────
window.navigateTo = navigateTo;

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initAnalysis();
  initReadmeGenerator();
  navigateTo('home');
});
