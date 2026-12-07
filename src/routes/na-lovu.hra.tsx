import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChaseScreen } from "@/components/chase/ChaseScreen";
import { useChaseTicker } from "@/components/chase/useChaseTicker";
import { aiAccuracy, createChase, reduceChase, type ChaseAction, type ChaseState } from "@/lib/chase/engine";
import { DIFFICULTIES, isCategoryId, type CategoryId, type Difficulty } from "@/lib/quiz/questions";

type Search = { mode: "local" | "ai"; cat: CategoryId; difficulty: Difficulty };

export const Route = createFileRoute("/na-lovu/hra")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    mode: s["mode"] === "ai" ? "ai" : "local",
    cat: isCategoryId(s["cat"]) ? (s["cat"] as CategoryId) : "mix",
    difficulty: DIFFICULTIES.some((d) => d.id === s["difficulty"]) ? (s["difficulty"] as Difficulty) : "mix",
  }),
  head: () => ({
    meta: [
      { title: "Na lovu — hra" },
      { name: "description", content: "Souboj soutěžícího s Lovcem na jednom zařízení nebo proti AI." },
      { property: "og:title", content: "Na lovu — hra" },
      { property: "og:description", content: "Uteč Lovci po 7 krocích." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChaseLocal,
});

function ChaseLocal() {
  const { mode, cat, difficulty } = Route.useSearch();
  const ai = mode === "ai";
  const [st, setSt] = useState<ChaseState | null>(null);
  const ref = useRef<ChaseState | null>(null);
  const dispatch = useCallback((a: ChaseAction) => {
    if (!ref.current) return;
    const next = reduceChase(ref.current, a);
    ref.current = next;
    setSt(next);
  }, []);

  useEffect(() => {
    const me = localStorage.getItem("az:name") || "Hráč 1";
    const g = reduceChase(createChase(cat, difficulty, { A: me, B: ai ? "AI Lovec" : "Hráč 2" }, !ai), { type: "START" });
    ref.current = g;
    setSt(g);
  }, [cat, difficulty, ai]);

  useChaseTicker(st, dispatch, true);

  // AI hunter answers after a short "thinking" pause.
  const qid = st?.phase === "question" ? st.question?.id : undefined;
  useEffect(() => {
    if (!ai || !qid || !ref.current?.question) return;
    const q = ref.current.question;
    const right = Math.random() < aiAccuracy(difficulty);
    const wrongs = [0, 1, 2].filter((i) => i !== q.correct);
    const index = right ? q.correct : wrongs[Math.floor(Math.random() * wrongs.length)] ?? 0;
    const t = setTimeout(() => dispatch({ type: "ANSWER", role: "hunter", index, now: Date.now() }), 2500 + Math.random() * 5000);
    return () => clearTimeout(t);
  }, [ai, qid, difficulty, dispatch, st?.stats.rounds]);

  if (!st) return null;
  return <ChaseScreen st={st} mySeats={ai ? ["A"] : ["A", "B"]} dispatch={dispatch} canControl local={!ai} />;
}
