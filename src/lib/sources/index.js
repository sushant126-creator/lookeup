import { searchWikipedia } from "./wikipedia";
import { searchHackerNews } from "./hackernews";
import { searchGitHub } from "./github";
import { searchBooks } from "./books";

export const SOURCES = [
  { id: "wikipedia", label: "Wikipedia", search: searchWikipedia },
  { id: "hackernews", label: "Hacker News", search: searchHackerNews },
  { id: "github", label: "GitHub", search: searchGitHub },
  { id: "books", label: "Books", search: searchBooks },
];