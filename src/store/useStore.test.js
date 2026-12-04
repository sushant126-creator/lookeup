import { describe, it, expect, beforeEach } from "vitest";
import { useStore } from "./useStore";

const ALL = ["wikipedia", "hackernews", "github", "books"];

beforeEach(() => {
  useStore.setState({ history: [], enabledSources: ALL });
});

describe("history", () => {
  it("adds the newest search first and removes duplicates", () => {
    const { addHistory } = useStore.getState();
    addHistory("react");
    addHistory("vite");
    addHistory("React");
    expect(useStore.getState().history).toEqual(["React", "vite"]);
  });

  it("ignores terms shorter than 2 characters", () => {
    useStore.getState().addHistory("a");
    expect(useStore.getState().history).toEqual([]);
  });

  it("keeps at most 10 items", () => {
    for (let i = 0; i < 15; i++) useStore.getState().addHistory(`term ${i}`);
    expect(useStore.getState().history).toHaveLength(10);
  });
});

describe("sources", () => {
  it("never lets the last source be turned off", () => {
    useStore.setState({ enabledSources: ["wikipedia"] });
    useStore.getState().toggleSource("wikipedia");
    expect(useStore.getState().enabledSources).toEqual(["wikipedia"]);
  });

  it("turns a source off and on", () => {
    useStore.getState().toggleSource("github");
    expect(useStore.getState().enabledSources).not.toContain("github");
    useStore.getState().toggleSource("github");
    expect(useStore.getState().enabledSources).toContain("github");
  });
});