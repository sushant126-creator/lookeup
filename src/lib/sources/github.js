export async function searchGitHub(query) {
  const params = new URLSearchParams({ q: query, per_page: "10" });

  const res = await fetch(`https://api.github.com/search/repositories?${params}`);
  if (!res.ok) throw new Error("GitHub request failed (rate limit?)");

  const data = await res.json();
  return data.items.map((repo) => ({
    id: String(repo.id),
    title: repo.full_name,
    url: repo.html_url,
    snippet: `⭐ ${repo.stargazers_count.toLocaleString()} · ${
      repo.description ?? "No description"
    }`,
    source: "github",
  }));
}