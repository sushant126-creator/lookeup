import { describe, it, expect, vi, afterEach } from "vitest";
import { searchWikipedia } from "./wikipedia";

afterEach(() => vi.unstubAllGlobals());

describe("searchWikipedia", () => {
  it("maps API results and strips HTML from snippets", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          query: {
            search: [
              {
                pageid: 1,
                title: "Black hole",
                snippet: 'A <span class="searchmatch">black</span> hole',
              },
            ],
          },
        }),
      })
    );

    const results = await searchWikipedia("black hole");

    expect(results).toEqual([
      {
        id: "1",
        title: "Black hole",
        url: "https://en.wikipedia.org/?curid=1",
        snippet: "A black hole",
        source: "wikipedia",
      },
    ]);
  });

  it("throws when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(searchWikipedia("x")).rejects.toThrow("Wikipedia request failed");
  });
});