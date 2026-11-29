import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, Code2, RefreshCw, Settings2 } from "lucide-react";
import { Badge, Empty, Modal, Panel } from "./components";
import { useOS } from "./store";

type Platform = "leetcode" | "codeforces" | "github";
type Names = Record<Platform, string>;
const emptyNames: Names = { leetcode: "", codeforces: "", github: "" };
type Count = { difficulty: string; count: number };
type LeetCode = { matchedUser: { username: string; submitStatsGlobal?: { acSubmissionNum?: Count[] } | null }; userContestRanking: { rating: number; attendedContestsCount: number } | null; recentAcSubmissionList: { id: string; title: string; titleSlug: string; timestamp: string }[] | null };
type Codeforces = { user: { handle: string; rating?: number; maxRating?: number; rank?: string }; ratings: { contestId: number; contestName: string; rank: number; oldRating: number; newRating: number }[]; submissions: { id: number; verdict?: string; creationTimeSeconds: number; problem: { contestId?: number; index: string; name: string; rating?: number; tags: string[] } }[] };
type Github = { user: { login: string; public_repos: number; html_url: string }; repositories: { id: number; name: string; description: string | null; html_url: string; language: string | null }[]; events: { id: string; type: string; created_at: string; repo: { name: string } }[] };
type Profile = LeetCode | Codeforces | Github;
const cacheAge = 10 * 60 * 1000;

async function fetchProfile(platform: Platform, username: string, signal: AbortSignal, force: boolean): Promise<Profile> {
  const name = encodeURIComponent(username);
  const get = async (url: string) => {
    const response = await fetch(url, { signal, cache: force ? "no-store" : "default" });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || body.message || `HTTP ${response.status}`);
    return body;
  };
  // GitHub explicitly supports browser CORS, avoiding a shared server-side rate limit.
  if (platform === "github") {
    const [user, repositories, events] = await Promise.all([
      get(`https://api.github.com/users/${name}`),
      get(`https://api.github.com/users/${name}/repos?sort=updated&per_page=30&type=owner`),
      get(`https://api.github.com/users/${name}/events/public?per_page=30`),
    ]);
    return { user, repositories, events };
  }
  if (platform === "codeforces") {
    try {
      const wait = async () => { await new Promise((resolve) => setTimeout(resolve, 2100)); if (signal.aborted) throw new DOMException("Aborted", "AbortError"); };
      const user = await get(`https://codeforces.com/api/user.info?handles=${name}`);
      if (user.status !== "OK") throw new Error(user.comment || "Codeforces profile unavailable.");
      await wait();
      const ratings = await get(`https://codeforces.com/api/user.rating?handle=${name}`);
      if (ratings.status !== "OK") throw new Error(ratings.comment || "Codeforces ratings unavailable.");
      await wait();
      const submissions = await get(`https://codeforces.com/api/user.status?handle=${name}&from=1&count=100`);
      for (const result of [user, ratings, submissions]) if (result.status !== "OK") throw new Error(result.comment || "Codeforces profile unavailable.");
      return { user: user.result[0], ratings: ratings.result, submissions: submissions.result };
    } catch (error) {
      if (signal.aborted) throw error;
      // Some Codeforces responses do not permit browser CORS; try the same-origin adapter.
      await new Promise((resolve) => setTimeout(resolve, 2100));
      if (signal.aborted) throw error;
    }
  }
  return get(`/api/coding?platform=${encodeURIComponent(platform)}&username=${name}`);
}

export function ConnectionSettings({ close }: { close: () => void }) {
  const { prefs, setPrefs } = useOS();
  const [names, setNames] = useState<Names>({ ...emptyNames, ...prefs.codingUsernames });
  const [error, setError] = useState("");
  return <Modal title="Connect your coding profiles" subtitle="Public profiles only. Your usernames are saved on this device." onClose={close}>
    <form onSubmit={(event) => {
      event.preventDefault();
      const clean = Object.fromEntries(Object.entries(names).map(([key, value]) => [key, value.trim()])) as Names;
      if (Object.values(clean).some((value) => value && !/^[A-Za-z0-9_-]{1,39}$/.test(value))) {
        setError("Usernames can contain letters, numbers, underscores and hyphens (up to 39 characters).");
        return;
      }
      setPrefs((prev) => ({ ...prev, codingUsernames: clean }));
      close();
    }}>
      {(["leetcode", "codeforces", "github"] as const).map((platform) => <label key={platform}>
        {platform === "leetcode" ? "LeetCode username" : platform === "codeforces" ? "Codeforces handle" : "GitHub username"}
        <input value={names[platform]} autoComplete="off" onChange={(event) => setNames({ ...names, [platform]: event.target.value })} placeholder="Username" />
      </label>)}
      {error && <p role="alert">{error}</p>}
      <div className="modal-footer"><span>No password or API key is required for public profiles.</span><button className="primary-btn">Save usernames</button></div>
    </form>
  </Modal>;
}

export function CodingProfile({ platform, configure }: { platform: Platform; configure: () => void }) {
  const { prefs } = useOS();
  const username = prefs.codingUsernames?.[platform]?.trim() || "";
  const [data, setData] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setData(null); setError("");
    if (!username) { setLoading(false); return () => controller.abort(); }
    const key = `axiom:coding-cache:${platform}:${username.toLowerCase()}`;
    try {
      const cached = JSON.parse(localStorage.getItem(key) || "null");
      if (!refresh && cached && Date.now() - cached.time < cacheAge) { setData(cached.data); setLoading(false); return () => controller.abort(); }
    } catch { /* Storage may be unavailable. Fetch without caching. */ }
    setLoading(true);
    fetchProfile(platform, username, controller.signal, refresh > 0)
      .then((profile) => {
        if (!active) return;
        setData(profile);
        try { localStorage.setItem(key, JSON.stringify({ time: Date.now(), data: profile })); } catch { /* Optional cache. */ }
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load this profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [platform, username, refresh]);

  if (!username) return <Panel><Empty title="Connect your profile" description="Add your public username to see your own activity here." /><div className="empty-action"><button className="secondary-btn" onClick={configure}><Settings2 size={14} /> Add username</button></div></Panel>;
  if (loading) return <Panel><p role="status">Loading {username}’s public profile…</p></Panel>;
  if (error) return <Panel><Empty title="Profile unavailable" description={error} /><div className="empty-action"><button className="secondary-btn" onClick={() => setRefresh((n) => n + 1)}><RefreshCw size={14} /> Try again</button> <button className="secondary-btn" onClick={configure}>Check username</button></div><p className="module-footnote">The platform may be unavailable or rate-limiting requests. LeetCode uses an unofficial endpoint.</p></Panel>;
  if (!data) return null;
  const header = <div className="integration-notice"><span>Public profile · {username}</span><button onClick={() => setRefresh((n) => n + 1)}><RefreshCw size={13} /> Refresh</button><button onClick={configure}><Settings2 size={13} /> Usernames</button></div>;
  if (platform === "leetcode") {
    const lc = data as LeetCode;
    const counts = lc.matchedUser.submitStatsGlobal?.acSubmissionNum ?? [];
    return <>{header}<div className="arena-stats">{["All", "Easy", "Medium", "Hard"].map((difficulty) => <Panel key={difficulty} className="arena-stat"><Code2 size={18} /><span>{difficulty === "All" ? "Problems solved" : difficulty}</span><strong>{counts.find((c) => c.difficulty === difficulty)?.count ?? "—"}</strong><small>Accepted problems</small></Panel>)}</div>
      <div className="arena-chart-grid"><Panel title="Contest rating" icon={Activity}><p>{lc.userContestRanking ? `${Math.round(lc.userContestRanking.rating)} · ${lc.userContestRanking.attendedContestsCount} contests` : "No public contest rating available."}</p></Panel><Panel title="Recently accepted" icon={Code2}>{lc.recentAcSubmissionList?.length ? lc.recentAcSubmissionList.map((s) => <div className="problem-row" key={s.id}><a href={`https://leetcode.com/problems/${encodeURIComponent(s.titleSlug)}/`} target="_blank" rel="noreferrer">{s.title} <ArrowUpRight size={12} /></a><span>{new Date(Number(s.timestamp) * 1000).toLocaleDateString()}</span></div>) : <p>No public recent accepted submissions available.</p>}</Panel></div><p className="module-footnote">LeetCode data uses an unofficial endpoint and may be unavailable.</p></>;
  }
  if (platform === "codeforces") {
    const cf = data as Codeforces;
    return <>{header}<div className="arena-stats">{[["Current rating", cf.user.rating ?? "Unrated"], ["Maximum rating", cf.user.maxRating ?? "—"], ["Rank", cf.user.rank ?? "Unrated"], ["Rated contests", cf.ratings.length]].map(([label, value]) => <Panel key={label} className="arena-stat"><Activity size={18} /><span>{label}</span><strong>{value}</strong><small>Codeforces</small></Panel>)}</div>
      <div className="arena-chart-grid"><Panel title="Recent contests" icon={Activity}>{cf.ratings.length ? cf.ratings.slice(-8).reverse().map((r) => <div className="problem-row" key={r.contestId}><div><a href={`https://codeforces.com/contest/${r.contestId}`} target="_blank" rel="noreferrer">{r.contestName}</a><span>Rank {r.rank}</span></div><Badge>{r.newRating} ({r.newRating - r.oldRating >= 0 ? "+" : ""}{r.newRating - r.oldRating})</Badge></div>) : <p>No rated contests yet.</p>}</Panel>
      <Panel title="Recent submissions" icon={Code2}>{cf.submissions.length ? cf.submissions.slice(0, 15).map((s) => <div className="problem-row" key={s.id}><div>{s.problem.contestId ? <a href={`https://codeforces.com/contest/${s.problem.contestId}/problem/${encodeURIComponent(s.problem.index)}`} target="_blank" rel="noreferrer">{s.problem.name}</a> : s.problem.name}<span>{s.problem.tags.join(", ") || "No tags"} {s.problem.rating ? `· ${s.problem.rating}` : ""}</span></div><Badge>{s.verdict || "Pending"}</Badge></div>) : <p>No public submissions found.</p>}</Panel></div><p className="module-footnote">Showing the latest 100 submissions, with up to 15 displayed.</p></>;
  }
  const gh = data as Github;
  return <>{header}<div className="workspace-banner"><div><h2>{gh.user.login}</h2><p>{gh.user.public_repos} public repositories</p></div><a className="secondary-btn" href={gh.user.html_url} target="_blank" rel="noreferrer">Open GitHub <ArrowUpRight size={14} /></a></div><div className="github-grid"><Panel title="Public repositories" icon={Code2}>{gh.repositories.length ? gh.repositories.map((repo) => <div className="repo-row" key={repo.id}><div><h3><a href={repo.html_url} target="_blank" rel="noreferrer">{repo.name}</a></h3><p>{repo.description || "No description"}</p><span>{repo.language || "Language not specified"}</span></div><ArrowUpRight size={14} /></div>) : <p>No public repositories found.</p>}</Panel><Panel title="Recent public activity" icon={Activity}>{gh.events.length ? gh.events.slice(0, 15).map((event) => <div className="commit-row" key={event.id}><div><h3>{event.type.replace(/Event$/, "")}</h3><p>{event.repo.name} · {new Date(event.created_at).toLocaleDateString()}</p></div></div>) : <p>No recent public activity available.</p>}</Panel></div><p className="module-footnote">GitHub public events have limited retention. Private repositories and activity are not connected.</p></>;
}
