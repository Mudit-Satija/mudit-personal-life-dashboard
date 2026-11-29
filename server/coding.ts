// Public-profile adapters only. No user credentials or arbitrary upstream URLs are accepted.
const usernamePattern = /^[A-Za-z0-9_-]{1,39}$/;
type Fetcher = typeof fetch;

async function json(fetcher: Fetcher, url: string, options?: RequestInit) {
  let response: Response;
  try {
    response = await fetcher(url, { ...options, signal: AbortSignal.timeout(10000) });
  } catch {
    throw new Error("The AXIOM server could not reach the platform. Check the server's internet access and try again.");
  }
  if (!response.ok) throw new Error(`Upstream returned HTTP ${response.status}`);
  return response.json();
}

export async function codingProfile(platform: string, username: string, fetcher: Fetcher = fetch): Promise<unknown> {
  if (!usernamePattern.test(username)) throw new Error("Invalid username. Use 1–39 letters, numbers, underscores or hyphens.");
  const name = encodeURIComponent(username);
  if (platform === "github") {
    const options = { headers: { Accept: "application/vnd.github+json", "User-Agent": "AXIOM-personal-dashboard" } };
    const [user, repositories, events] = await Promise.all([
      json(fetcher, `https://api.github.com/users/${name}`, options),
      json(fetcher, `https://api.github.com/users/${name}/repos?sort=updated&per_page=30&type=owner`, options),
      json(fetcher, `https://api.github.com/users/${name}/events/public?per_page=30`, options),
    ]);
    return { user, repositories, events };
  }
  if (platform === "codeforces") {
    // Codeforces permits at most one request every two seconds.
    const user = await json(fetcher, `https://codeforces.com/api/user.info?handles=${name}`);
    if (user.status !== "OK") throw new Error(user.comment || "Codeforces could not load this profile.");
    await new Promise((resolve) => setTimeout(resolve, 2100));
    const ratings = await json(fetcher, `https://codeforces.com/api/user.rating?handle=${name}`);
    if (ratings.status !== "OK") throw new Error(ratings.comment || "Codeforces could not load ratings.");
    await new Promise((resolve) => setTimeout(resolve, 2100));
    const submissions = await json(fetcher, `https://codeforces.com/api/user.status?handle=${name}&from=1&count=100`);
    for (const result of [user, ratings, submissions]) {
      if (result.status !== "OK") throw new Error(result.comment || "Codeforces could not load this profile.");
    }
    if (!user.result?.[0] || !Array.isArray(ratings.result) || !Array.isArray(submissions.result)) throw new Error("Codeforces returned an incomplete profile.");
    return { user: user.result[0], ratings: ratings.result, submissions: submissions.result };
  }
  if (platform === "leetcode") {
    const query = `query AxiomProfile($username: String!) {
      matchedUser(username: $username) { username submitStatsGlobal { acSubmissionNum { difficulty count } } }
      userContestRanking(username: $username) { rating attendedContestsCount }
      recentAcSubmissionList(username: $username, limit: 15) { id title titleSlug timestamp }
    }`;
    const result = await json(fetcher, "https://leetcode.com/graphql/", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "AXIOM-personal-dashboard" },
      body: JSON.stringify({ query, variables: { username } }),
    });
    if (!result.data?.matchedUser) throw new Error("LeetCode profile data is unavailable or the username was not found.");
    return result.data;
  }
  throw new Error("Unsupported platform.");
}

export async function handleCodingRequest(request: Request, fetcher: Fetcher = fetch): Promise<Response> {
  if (request.method !== "GET") return Response.json({ error: "Method not allowed." }, { status: 405 });
  const url = new URL(request.url);
  const platform = url.searchParams.get("platform") || "";
  const username = url.searchParams.get("username") || "";
  if (!usernamePattern.test(username) || !["github", "codeforces", "leetcode"].includes(platform)) {
    return Response.json({ error: "Invalid platform or username." }, { status: 400 });
  }
  try {
    const data = await codingProfile(platform, username, fetcher);
    return Response.json(data, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The platform is temporarily unavailable.";
    return Response.json({ error: message }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
