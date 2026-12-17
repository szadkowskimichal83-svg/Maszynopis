import { Suspense } from "react";
import { ZenEditor } from "@/components/ZenEditor";

export default function PiszPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-paper)] font-mono-tabular text-xs text-[var(--ink-muted)]">
          Otwieram czystą kartkę...
        </div>
      }
    >
      <ZenEditor />
    </Suspense>
  );
}
