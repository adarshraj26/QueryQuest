"use client";

import { Separator } from "react-resizable-panels";

export function ResizeHandle({
  orientation = "horizontal",
}: {
  orientation?: "horizontal" | "vertical";
}) {
  if (orientation === "vertical") {
    return (
      <Separator className="group relative flex h-2.5 shrink-0 items-center justify-center bg-transparent hover:bg-[#8B5CF6]/15 transition-colors cursor-row-resize select-none">
        <div className="h-0.5 w-14 rounded-full bg-white/15 group-hover:bg-[#8B5CF6] transition-colors" />
      </Separator>
    );
  }

  return (
    <Separator className="group relative flex w-2.5 shrink-0 items-center justify-center bg-transparent hover:bg-[#8B5CF6]/15 transition-colors cursor-col-resize select-none">
      <div className="h-14 w-0.5 rounded-full bg-white/15 group-hover:bg-[#8B5CF6] transition-colors" />
    </Separator>
  );
}
