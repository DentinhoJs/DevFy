/**
 * DEVIFY — GitHub API Utilities
 * Uses the public GitHub REST API — no authentication required for basic data
 */

const GITHUB_API = "https://api.github.com";

/**
 * Fetch full profile data for analysis
 */
export async function fetchGitHubProfile(username) {
  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`${GITHUB_API}/users/${username}`),
      fetch(`${GITHUB_API}/users/${username}/repos?sort=updated&per_page=30`),
      fetch(`${GITHUB_API}/users/${username}/events/public?per_page=30`),
    ]);

    if (!userRes.ok) {
      if (userRes.status === 404) throw new Error("User not found");
      if (userRes.status === 403) throw new Error("Rate limit exceeded. Try again in a minute.");
      throw new Error("Failed to fetch GitHub profile");
    }

    const user = await userRes.json();
    const repos = reposRes.ok ? await reposRes.json() : [];
    const events = eventsRes.ok ? await eventsRes.json() : [];

    // Aggregate language stats
    const languageMap = {};
    repos.forEach((r) => {
      if (r.language) languageMap[r.language] = (languageMap[r.language] || 0) + 1;
    });
    const topLanguages = Object.entries(languageMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([lang, count]) => ({ lang, count }));

    // Pinned / featured repos (top by stars + recent activity)
    const topRepos = [...repos]
      .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 6)
      .map((r) => ({
        name: r.name,
        description: r.description,
        stars: r.stargazers_count,
        forks: r.forks_count,
        language: r.language,
        hasReadme: !r.description ? false : true,
        updatedAt: r.updated_at,
        url: r.html_url,
        isForked: r.fork,
      }));

    // Activity in last 30 days
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recentActivity = events
      .filter((e) => new Date(e.created_at).getTime() > thirtyDaysAgo)
      .reduce((acc, e) => {
        acc[e.type] = (acc[e.type] || 0) + 1;
        return acc;
      }, {});

    return {
      profile: {
        login: user.login,
        name: user.name,
        bio: user.bio,
        avatar: user.avatar_url,
        url: user.html_url,
        company: user.company,
        location: user.location,
        blog: user.blog,
        twitter: user.twitter_username,
        publicRepos: user.public_repos,
        followers: user.followers,
        following: user.following,
        createdAt: user.created_at,
        hireable: user.hireable,
      },
      repos: {
        total: repos.length,
        totalStars: repos.reduce((s, r) => s + r.stargazers_count, 0),
        originalRepos: repos.filter((r) => !r.fork).length,
        forkedRepos: repos.filter((r) => r.fork).length,
        withDescription: repos.filter((r) => r.description).length,
        withWebsite: repos.filter((r) => r.homepage).length,
        top: topRepos,
      },
      languages: topLanguages,
      activity: {
        recentEvents: recentActivity,
        totalEventsLast30d: events.filter((e) => new Date(e.created_at).getTime() > thirtyDaysAgo).length,
      },
    };
  } catch (err) {
    throw err;
  }
}

/**
 * Quick check if username exists
 */
export async function checkUsername(username) {
  try {
    const res = await fetch(`${GITHUB_API}/users/${username}`);
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Get language color for badges
 */
export const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C#": "#178600",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Lua: "#000080",
  R: "#198CE7",
};
