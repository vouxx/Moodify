"use client";

import { useState, useRef, useCallback } from "react";

const HISTORY_KEY = "moodify_search_history";
const MAX_HISTORY = 15;

export interface SearchTrack {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  album: {
    id: string;
    name: string;
    images: { url: string; width?: number; height?: number }[];
  };
  duration_ms: number;
  preview_url: string | null;
  uri: string;
  external_urls: { spotify: string };
}

export interface SearchArtist {
  id: string;
  name: string;
  images: { url: string }[];
  genres: string[];
  followers: number;
}

export interface SearchAlbum {
  id: string;
  name: string;
  images: { url: string }[];
  artists: { id: string; name: string }[];
  release_date: string;
  total_tracks: number;
}

export interface SearchPlaylist {
  id: string;
  name: string;
  images: { url: string }[];
  owner: string;
  tracks_total: number;
  description: string;
}

export interface SearchResults {
  tracks: SearchTrack[];
  artists: SearchArtist[];
  albums: SearchAlbum[];
  playlists: SearchPlaylist[];
}

export function useSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults(null);
      setError(false);
      return;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data);
    } catch (err) {
      if (!(err instanceof Error && err.name === "AbortError")) {
        setResults(null);
        setError(true);
      }
    } finally {
      // 새 검색으로 교체(abort)된 요청이 진행 중인 검색의 로딩 표시를 끄지 않도록
      if (controllerRef.current === controller) setLoading(false);
    }
  }, []);

  const debouncedSearch = useCallback(
    (q: string) => {
      setQuery(q);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (!q.trim()) {
        setResults(null);
        return;
      }
      timerRef.current = setTimeout(() => search(q), 300);
    },
    [search]
  );

  const clear = useCallback(() => {
    setQuery("");
    setResults(null);
    setError(false);
    controllerRef.current?.abort();
    controllerRef.current = null;
    setLoading(false);
  }, []);

  return { query, results, loading, error, debouncedSearch, clear, search };
}

export function getSearchHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addSearchHistory(query: string) {
  try {
    const history = getSearchHistory().filter((h) => h !== query);
    history.unshift(query);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
  } catch {}
}

export function clearSearchHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {}
}
