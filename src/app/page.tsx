"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";

import { PlaceCard } from "@/components/place-card";
import { PlaceForm } from "@/components/place-form";
import { StatsPill } from "@/components/stats-pill";
import { ThemeToggle } from "@/components/theme-toggle";
import { usePlaces } from "@/lib/use-places";

const PAGE_SIZE = 10;

export default function Home() {
  const { places, loading, loadingMore, hasMore, error, loadMore } = usePlaces(PAGE_SIZE);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      const el = spotlightRef.current;
      if (!el) return;
      el.style.setProperty("--mouse-x", `${e.clientX}px`);
      el.style.setProperty("--mouse-y", `${e.clientY}px`);
    }
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const avgRatingTotal = useMemo(() => {
    const totalSum = places.reduce((s, p) => s + p.rating_sum, 0);
    const totalCount = places.reduce((c, p) => c + p.rating_count, 0);
    return totalCount === 0 ? 0 : totalSum / totalCount;
  }, [places]);

  return (
    <>
      <div ref={spotlightRef} className="mouse-spotlight" aria-hidden />

      <main className="relative mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <motion.header initial="hidden" animate="show" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <span className="inline-block h-px w-6 bg-foreground/30" />
              <span>校園美食地圖 · 2026</span>
            </div>
            <ThemeToggle />
          </div>

          <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="italic">Campus</span>
            <span>Food</span>
            <span className="text-primary">.</span>
          </h1>

          <p className="max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            校園美食清單 — 列表式顯示、可新增地點、可評分，並即時同步。
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <StatsPill label="地點數" value={places.length} />
            <StatsPill label="平均分" value={avgRatingTotal} accent />
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-[12px]">
              <span className="live-dot" aria-hidden />
              <span className="text-muted-foreground">即時連線中</span>
            </span>
          </div>
        </motion.header>

        <section aria-label="新增地點">
          <PlaceForm />
        </section>

        <section aria-label="地點列表" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl tracking-tight sm:text-3xl">校園美食</h2>
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">依平均評分排序 · 每頁 {PAGE_SIZE} 筆</span>
          </div>

          {loading ? (
            <div className="flex flex-col gap-3" aria-hidden>
              {[0,1,2].map(i => <div key={i} className="h-24 rounded-2xl border border-border/60 bg-card/40" />)}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
              讀取失敗：{error}
            </div>
          ) : places.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 py-16 text-center">
              <p className="font-display text-2xl italic text-muted-foreground">還沒有人新增地點</p>
              <p className="mt-2 text-sm text-muted-foreground/80">你來當第一個 ✨</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {places.map((p) => <PlaceCard key={p.id} place={p} />)}
              </AnimatePresence>

              <div className="pt-2 flex justify-center">
                {hasMore ? (
                  <button onClick={loadMore} className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 border border-border bg-card/70">
                    {loadingMore ? "載入中…" : "載入更多"}
                  </button>
                ) : (
                  <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">— 沒有更多了 —</p>
                )}
              </div>
            </div>
          )}
        </section>

        <footer className="pt-8 pb-4 text-center text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">
          built with Next.js · Supabase · Motion
        </footer>
      </main>
    </>
  );
}

