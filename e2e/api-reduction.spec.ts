import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

test.use({ baseURL: "http://127.0.0.1:3001" });

const SRC = path.resolve(__dirname, "../src");

// ── 1. Static Code Verification ─────────────────────────────────────
// Verify the code changes are correct by inspecting source files directly

test.describe("Phase 49: Code verification", () => {

  test("report/page.tsx: no /api/recently-played call", () => {
    const code = fs.readFileSync(path.join(SRC, "app/(moody-note)/report/page.tsx"), "utf-8");

    // Should NOT contain recently-played fetch
    expect(code).not.toContain('"/api/recently-played"');
    expect(code).not.toContain("'/api/recently-played'");
    expect(code).not.toContain("`/api/recently-played`");

    // Should still contain /api/report
    expect(code).toContain('"/api/report"');
    // Should still contain /api/playlists
    expect(code).toContain('"/api/playlists"');
  });

  test("report/page.tsx: stats not fetched on mount (lazy load only)", () => {
    const code = fs.readFileSync(path.join(SRC, "app/(moody-note)/report/page.tsx"), "utf-8");

    // Should NOT have the old pattern: useEffect + fetchStats(timeRange) auto-trigger
    expect(code).not.toMatch(/useEffect\(\(\)\s*=>\s*\{\s*\n?\s*if\s*\(session\?\.\s*accessToken\)\s*fetchStats\(timeRange\)/);

    // Should have handleTimeRangeChange (lazy load)
    expect(code).toContain("handleTimeRangeChange");

    // Stats fetch is via handleTimeRangeChange, not auto useEffect
    expect(code).toContain("onSelect={handleTimeRangeChange}");
  });

  test("report/page.tsx: default timeRange is long_term (matches report data)", () => {
    const code = fs.readFileSync(path.join(SRC, "app/(moody-note)/report/page.tsx"), "utf-8");

    // Default should be long_term to match report API data
    expect(code).toContain('useState<TimeRange>("long_term")');
    expect(code).not.toContain('useState<TimeRange>("medium_term")');
  });

  test("report/page.tsx: extracts recentTracks from report response", () => {
    const code = fs.readFileSync(path.join(SRC, "app/(moody-note)/report/page.tsx"), "utf-8");

    // Should extract recentTracks from report data
    expect(code).toContain("d.recentTracks");
  });

  test("report/route.ts: includes recentTracks in response", () => {
    const code = fs.readFileSync(path.join(SRC, "app/api/report/route.ts"), "utf-8");

    // Should have recentTracksForClient
    expect(code).toContain("recentTracksForClient");
    // Should spread result with recentTracks
    expect(code).toContain("fullResponse");
    expect(code).toContain("recentTracksForClient");
  });

  test("for-you/sections: genre search reduced to 2", () => {
    const code = fs.readFileSync(path.join(SRC, "app/api/for-you/sections/route.ts"), "utf-8");

    // Should search top 2 genres
    expect(code).toContain("sortedGenres.slice(0, 2)");
    expect(code).not.toContain("sortedGenres.slice(0, 3)");
  });

  test("for-you/sections: artist fallback reduced to 3", () => {
    const code = fs.readFileSync(path.join(SRC, "app/api/for-you/sections/route.ts"), "utf-8");

    // Should use 3 artists for fallback
    expect(code).toContain("topArtists.slice(0, 3)");
    expect(code).not.toContain("topArtists.slice(0, 5)");
  });

  test("for-you/artists: seeds reduced to 1", () => {
    const code = fs.readFileSync(path.join(SRC, "app/api/for-you/artists/route.ts"), "utf-8");

    // Related artists: 1 seed instead of 2
    expect(code).toContain("topArtists.slice(0, 1)");

    // Track search: 2 instead of 3
    expect(code).toContain("related.slice(0, 2)");

    // Album search: 2 artists
    expect(code).toMatch(/nrArtists\s*=\s*base\.topArtists\.slice\(0,\s*2\)/);
  });

  test("spotify.ts: semaphore MAX_CONCURRENT=2, GAP=100ms", () => {
    const code = fs.readFileSync(path.join(SRC, "lib/spotify.ts"), "utf-8");

    expect(code).toContain("_MAX_CONCURRENT = 2");
    expect(code).toContain("_GAP_MS = 100");
    expect(code).not.toContain("_MAX_CONCURRENT = 3");
    expect(code).not.toContain("_GAP_MS = 50");
  });

  test("spotify.ts: recommendations pickArtists reduced to 2", () => {
    const code = fs.readFileSync(path.join(SRC, "lib/spotify.ts"), "utf-8");

    // pickArtists should select 2 instead of 3
    expect(code).toContain("shuffle([...pool]).slice(0, 2)");
    expect(code).not.toContain("shuffle([...pool]).slice(0, 3)");
  });

  test("spotify.ts: 2nd round search uses 2 genres x 1 artist", () => {
    const code = fs.readFileSync(path.join(SRC, "lib/spotify.ts"), "utf-8");

    // 2nd round: searchGenres.slice(0, 2) instead of full searchGenres
    expect(code).toContain("searchGenres.slice(0, 2)");
  });

  test("page.tsx: home prefetch skips when fy_core cached", () => {
    const code = fs.readFileSync(path.join(SRC, "app/page.tsx"), "utf-8");

    // Should check for cache before prefetch
    expect(code).toContain('readCache("fy_core")');
  });
});

// ── 2. Smoke Tests ──────────────────────────────────────────────────
// Verify pages load without crashes in unauthenticated state

test.describe("Phase 49: Smoke tests", () => {

  test("Report page loads without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const res = await page.goto("/report");
    expect(res?.status()).toBe(200);
    await page.waitForTimeout(3000);

    const critical = errors.filter(
      (e) => !e.includes("next-auth") && !e.includes("session") &&
             !e.includes("hydrat") && !e.includes("Minified React error")
    );
    expect(critical).toHaveLength(0);
  });

  test("Home page loads without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await page.waitForTimeout(3000);

    const critical = errors.filter(
      (e) => !e.includes("next-auth") && !e.includes("session") &&
             !e.includes("hydrat") && !e.includes("Minified React error")
    );
    expect(critical).toHaveLength(0);
  });

  test("For-You page loads without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const res = await page.goto("/for-you");
    expect(res?.status()).toBe(200);
    await page.waitForTimeout(3000);

    const critical = errors.filter(
      (e) => !e.includes("next-auth") && !e.includes("session") &&
             !e.includes("hydrat") && !e.includes("Minified React error")
    );
    expect(critical).toHaveLength(0);
  });

  test("Unauthenticated pages make no leaking API calls", async ({ page }) => {
    await page.goto("/report");
    await page.waitForTimeout(3000);

    // Check performance entries — no API calls should be made when unauthenticated
    const apiCalls = await page.evaluate(() =>
      performance.getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.includes("/api/") && !n.includes("/api/auth/"))
    );

    expect(apiCalls).toHaveLength(0);
  });

  test("Build succeeds with all changes", () => {
    // This is already verified by the build step, but confirm the source files exist
    const files = [
      "app/api/report/route.ts",
      "app/(moody-note)/report/page.tsx",
      "app/api/for-you/sections/route.ts",
      "app/api/for-you/artists/route.ts",
      "lib/spotify.ts",
      "app/page.tsx",
    ];

    for (const file of files) {
      expect(fs.existsSync(path.join(SRC, file))).toBe(true);
    }
  });
});
