"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export function PlaceForm() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = name.trim();
    const a = address.trim();
    const lat = latitude.trim();
    const lng = longitude.trim();
    if (!n || !a || !lat || !lng) return;

    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase.from("places").insert({
      name: n,
      address: a,
      latitude: lat,
      longitude: lng,
    });

    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setName("");
    setAddress("");
    setLatitude("");
    setLongitude("");
    // success: UI cleared
  }

  return (
    <form onSubmit={handleSubmit} className={cn("rounded-3xl border border-border/70 bg-card/70 p-5 sm:p-7")}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="店名"
          className="input"
          maxLength={100}
        />
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="地址"
          className="input"
          maxLength={200}
        />
        <input
          value={latitude}
          onChange={(e) => setLatitude(e.target.value)}
          placeholder="緯度 (e.g. 25.0330)"
          className="input"
        />
        <input
          value={longitude}
          onChange={(e) => setLongitude(e.target.value)}
          placeholder="經度 (e.g. 121.5654)"
          className="input"
        />
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={submitting || !name || !address || !latitude || !longitude}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {submitting ? "送出中…" : "新增地點"}
        </button>
      </div>

      {error ? <p className="mt-3 text-sm text-destructive">送出失敗：{error}</p> : null}
    </form>
  );
}
