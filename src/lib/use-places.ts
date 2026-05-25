"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { supabase } from "@/lib/supabase";
import type { Place } from "@/types/database";

const DEFAULT_PAGE_SIZE = 10;

function avgRating(p: Place) {
  return p.rating_count === 0 ? 0 : p.rating_sum / p.rating_count;
}

function sortByRating(list: Place[]): Place[] {
  return [...list].sort((a, b) => {
    const ar = avgRating(a);
    const br = avgRating(b);
    if (br !== ar) return br - ar;
    if (b.rating_count !== a.rating_count) return b.rating_count - a.rating_count;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function usePlaces(pageSize = DEFAULT_PAGE_SIZE) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const offsetRef = useRef(0);
  const idSetRef = useRef<Set<string>>(new Set());
  const inFlightRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    const isFirst = offsetRef.current === 0;
    if (isFirst) setLoading(true);
    else setLoadingMore(true);

    const from = offsetRef.current;
    const to = from + pageSize - 1;

    const { data, error: fetchError } = await supabase
      .from("places")
      .select("*")
      .range(from, to);

    inFlightRef.current = false;

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      setLoadingMore(false);
      return;
    }

    const batch = (data ?? []).filter((p) => {
      if (idSetRef.current.has(p.id)) return false;
      idSetRef.current.add(p.id);
      return true;
    });

    setPlaces((prev) => sortByRating([...prev, ...batch]));
    offsetRef.current = from + (data?.length ?? 0);
    setHasMore((data?.length ?? 0) === pageSize);
    setLoading(false);
    setLoadingMore(false);
  }, [pageSize]);

  useEffect(() => {
    loadMore();

    const channel = supabase
      .channel("places-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "places" },
        (payload) => {
          const next = payload.new as Place;
          if (idSetRef.current.has(next.id)) return;
          idSetRef.current.add(next.id);
          setPlaces((prev) => sortByRating([next, ...prev]));
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "places" },
        (payload) => {
          const next = payload.new as Place;
          setPlaces((prev) => sortByRating(prev.map((p) => (p.id === next.id ? next : p))));
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "places" },
        (payload) => {
          const old = payload.old as Pick<Place, "id">;
          idSetRef.current.delete(old.id);
          setPlaces((prev) => prev.filter((p) => p.id !== old.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { places, loading, loadingMore, hasMore, error, loadMore };
}
