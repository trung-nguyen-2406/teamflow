import { useEffect, useMemo, useRef, useState } from "react";
import Fuse from "fuse.js";
import { useTasks } from "./useTasks";
import { useMembers } from "./useMembers";

//Cam on ChatGPT nhe!

/**
 * Unified search hook.
 * - default is client-side Fuse.js
 * - debounced, race-safe, avoids dependency loops
 */

export type SearchResult = {
  type: "task" | "member";
  item: any;
  score?: number | null;
};

export function useSearch(mode: "client" | "server" = "client") {
  const { data: tasks = [] } = useTasks();
  const { data: members = [] } = useMembers();

  // Keep a minimal serializable fingerprint so Fuse isn't recreated on every render
  const tasksKey = useMemo(() => tasks?.length ?? 0, [tasks?.length]);
  const membersKey = useMemo(() => members?.length ?? 0, [members?.length]);

  // Build the searchable list for fuse (flat objects with _type marker)
  const searchableList = useMemo(() => {
    // shallow copies only; avoid including methods or non-serializable items
    const t = (tasks ?? []).map((x: any) => ({ _type: "task", ...x }));
    const m = (members ?? []).map((x: any) => ({ _type: "member", ...x }));
    return [...t, ...m];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasksKey, membersKey]); // we depend only on length fingerprint to reduce churn

  // Create fuse instance - stable unless searchableList length changes
  const fuse = useMemo(() => {
    return new Fuse(searchableList, {
      keys: [
        { name: "title", weight: 2 },
        { name: "description", weight: 1 },
        { name: "tags", weight: 1 },
        { name: "name", weight: 2 }, // for members
      ],
      threshold: 0.45,
      includeScore: true,
      includeMatches: false,
      minMatchCharLength: 1,
    });
  }, [searchableList]);

  // hook state
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  // refs for debounce and mounted flag
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // main effect: watch query and run search (debounced)
  useEffect(() => {
    // clear previous timer
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const q = (query ?? "").trim();

    if (q.length === 0) {
      // intentionally minimal updates to avoid loops:
      // only update if we actually have results or loading state set
      if (results.length > 0) setResults([]);
      if (loading) setLoading(false);
      return;
    }

    setLoading(true);

    // debounce small delay
    timerRef.current = window.setTimeout(async () => {
      try {
        if (!mountedRef.current) return;
        if (mode === "server") {
          // server implementation not included here (you can plug in searchTasksServer)
          // fallback to client fuse if server not used:
          const fuseRes = fuse.search(q, { limit: 50 });
          const mapped = fuseRes.map((r) => ({
            type: (r.item as any)._type as "task" | "member",
            item: r.item,
            score: r.score ?? null,
          }));
          if (mountedRef.current) {
            setResults(mapped);
          }
        } else {
          // client-side fuzzy search
          const fuseRes = fuse.search(q, { limit: 50 });
          const mapped = fuseRes.map((r) => ({
            type: (r.item as any)._type as "task" | "member",
            item: r.item,
            score: r.score ?? null,
          }));
          if (mountedRef.current) {
            setResults(mapped);
          }
        }
      } catch (err) {
        console.error("search error", err);
        if (mountedRef.current) setResults([]);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    }, 120);

    // cleanup
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // intentionally exclude `results` and `loading` from deps to avoid loops
    // include `fuse` & `mode` & `query`
  }, [query, fuse, mode]);

  return { query, setQuery, results, loading };
}
