import { useEffect } from "react";
import type { ChaseAction, ChaseState } from "@/lib/chase/engine";

/** The authoritative device advances timers (question timeout, reveal pause). */
export function useChaseTicker(st: ChaseState | null, dispatch: (a: ChaseAction) => void, active: boolean) {
  const timed = !!st && (st.phase === "question" || st.phase === "reveal");
  useEffect(() => {
    if (!active || !timed) return;
    const t = setInterval(() => dispatch({ type: "TICK", now: Date.now() }), 250);
    return () => clearInterval(t);
  }, [active, timed, dispatch]);
}
