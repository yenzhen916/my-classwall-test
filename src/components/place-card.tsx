"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { addLiked, hasLiked } from "@/lib/liked-store";
import type { Place } from "@/types/database";
import { cn } from "@/lib/utils";

type Props = { place: Place };

export function PlaceCard({ place }: Props) {
  const [pending, setPending] = useState(false);
  const [rated, setRated] = useState(false);
  const [localPlace, setLocalPlace] = useState(place);

  // `hasLiked` 讀取 sessionStorage，hydration 後需同步狀態。
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    setRated(hasLiked(place.id));
    setLocalPlace(place);
  }, [place]);

  const avg = localPlace.rating_count === 0 ? 0 : localPlace.rating_sum / localPlace.rating_count;

  async function handleRate(value: number) {
    if (pending || rated) return;
    setPending(true);
    const newSum = localPlace.rating_sum + value;
    const newCount = localPlace.rating_count + 1;

    const { error } = await supabase
      .from("places")
      .update({ rating_sum: newSum, rating_count: newCount })
      .eq("id", localPlace.id);

    setPending(false);
    if (error) {
      console.error("評分失敗", error);
      return;
    }
    addLiked(localPlace.id);
    setRated(true);
    setLocalPlace({ ...localPlace, rating_sum: newSum, rating_count: newCount });
  }

  return (
    <article className={cn("rounded-2xl border border-border/70 bg-card p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-medium">{localPlace.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{localPlace.address}</p>
          <p className="mt-2 text-sm">平均評分：{avg.toFixed(1)}（{localPlace.rating_count} 則）</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-1">
            {[1,2,3,4,5].map((v) => (
              <button
                key={v}
                onClick={() => handleRate(v)}
                disabled={pending || rated}
                className={cn("rounded-full px-3 py-1 text-sm border", rated ? "border-border/60 bg-muted/60 cursor-not-allowed" : "hover:bg-primary/10")}
              >
                {v}★
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
