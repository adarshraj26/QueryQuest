"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Repeat, Sparkles } from "lucide-react";
import { getDueReviewItems, type ReviewItem } from "@/lib/spaced-repetition";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ReviewQueueCard() {
  const [items, setItems] = React.useState<ReviewItem[]>([]);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => setItems(getDueReviewItems()));
    return () => cancelAnimationFrame(id);
  }, []);

  if (items.length === 0) return null;

  return (
    <Card className="p-4 space-y-3 border-[#22D3EE]/30 bg-[#151A24]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Repeat className="h-4 w-4 text-[#22D3EE]" />
          <h3 className="text-sm font-bold text-white">Spaced-Repetition Review Queue</h3>
        </div>
        <Badge variant="cyan">{items.length} due</Badge>
      </div>
      <p className="text-xs text-[#9AA4B8]">
        Challenges you struggled with or used hints on resurface here to lock them into long-term memory.
      </p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 3).map((item) => (
          <Link
            key={item.slug}
            href={`/challenges/${item.slug}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0D1117] px-3 py-2.5 text-xs hover:border-[#22D3EE]/50 transition-colors"
          >
            <div className="min-w-0">
              <p className="font-semibold text-white truncate">{item.title}</p>
              <p className="text-[10.5px] text-[#9AA4B8] flex items-center gap-1 mt-0.5">
                <Sparkles className="h-2.5 w-2.5 text-[#FBBF24]" />
                {item.topic} · {item.misses} review{item.misses === 1 ? "" : "s"}
              </p>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" />
          </Link>
        ))}
      </div>
    </Card>
  );
}
