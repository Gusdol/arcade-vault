"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function SignalLost({ message }: { message: string }) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  return (
    <div className="signal-lost" role="status">
      <div className="signal-bars" aria-hidden="true" />
      <p className="signal-title">SEÑAL PERDIDA</p>
      <p className="text-ink-dim">{message}</p>
      <button
        type="button"
        className="btn magenta"
        disabled={isRetrying}
        onClick={() => startRetry(() => router.refresh())}
      >
        {isRetrying ? "REINTENTANDO…" : "REINTENTAR"}
      </button>
    </div>
  );
}
