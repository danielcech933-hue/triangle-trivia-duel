import { poolFor, type CategoryId, type Difficulty, type Question } from "@/lib/quiz/questions";
import { normalize } from "@/lib/quiz/validate";

export type ChaseSeat = "A" | "B";
export type Role = "contestant" | "hunter";
export type Tier = "high" | "mid" | "low";

/** Board: hunter starts on step 0, steps 1–7, contestant is home on step 8. */
export const HOME = 8;
export const OFFERS: Record<Tier, { start: number; amount: number; label: string; note: string }> = {
  high: { start: 2, amount: 100000, label: "Vyšší nabídka", note: "Náskok jen 2 kroky" },
  mid: { start: 3, amount: 30000, label: "Základní nabídka", note: "Náskok 3 kroky" },
  low: { start: 4, amount: 10000, label: "Nižší nabídka", note: "Náskok 4 kroky" },
};
export const TIERS: Tier[] = ["high", "mid", "low"];
export const QUESTION_MS = 20000;
export const SECOND_MS = 5000;
export const HANDOFF_MS = 15000;
export const REVEAL_MS = 3500;

export interface ChaseQuestion { id: string; q: string; options: string[]; correct: number }
export interface ChaseState {
  phase: "lobby" | "offer" | "question" | "reveal" | "over";
  category: CategoryId;
  difficulty: Difficulty;
  names: Record<ChaseSeat, string>;
  hunter: ChaseSeat;
  /** One shared device: the second answer gets time to pass the phone. */
  handoff: boolean;
  tier: Tier | null;
  contestantPos: number;
  hunterPos: number;
  question: ChaseQuestion | null;
  picks: Partial<Record<Role, number>>;
  deadline: number;
  used: string[];
  winner: Role | null;
  stats: { rounds: number; contestant: number; hunter: number };
  seq: number;
}

export type ChaseAction =
  | { type: "NAMES"; names: Record<ChaseSeat, string> }
  | { type: "SWAP" }
  | { type: "START" }
  | { type: "OFFER"; tier: Tier; now: number }
  | { type: "ANSWER"; role: Role; index: number; now: number }
  | { type: "TICK"; now: number }
  | { type: "REMATCH"; swap: boolean };

export const otherSeat = (s: ChaseSeat): ChaseSeat => (s === "A" ? "B" : "A");
export const roleOf = (st: ChaseState, seat: ChaseSeat): Role => (seat === st.hunter ? "hunter" : "contestant");
export const seatOf = (st: ChaseState, role: Role): ChaseSeat => (role === "hunter" ? st.hunter : otherSeat(st.hunter));

/** Builds an A/B/C question from the existing bank: 1 correct answer + 2 answers of other questions in the same category. */
export function buildQuestion(pool: Question[], used: Set<string>, rng: () => number = Math.random): ChaseQuestion | null {
  if (pool.length < 3) return null;
  let base: Question | undefined;
  for (let i = 0; i < 40 && !base; i++) {
    const cand = pool[Math.floor(rng() * pool.length)];
    if (cand && !used.has(cand.id) && cand.answers[0]) base = cand;
  }
  base ??= pool.find((q) => !used.has(q.id) && q.answers[0]) ?? pool[0];
  if (!base?.answers[0]) return null;
  const correct = base.answers[0];
  const taken = new Set(base.answers.map(normalize));
  const words = correct.trim().split(/\s+/).length;
  const same = pool.filter((q) => q.cat === base.cat);
  const wrong: string[] = [];
  for (let i = 0; i < 300 && wrong.length < 2; i++) {
    const cand = same[Math.floor(rng() * same.length)]?.answers[0];
    if (!cand) continue;
    const n = normalize(cand);
    // First tries prefer answers of the same length so the right one does not stand out.
    if (!n || taken.has(n) || (i < 150 && cand.trim().split(/\s+/).length !== words)) continue;
    taken.add(n);
    wrong.push(cand);
  }
  if (wrong.length < 2) return null;
  const options = [correct, ...wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { id: base.id, q: base.q, options, correct: options.indexOf(correct) };
}

export function createChase(category: CategoryId, difficulty: Difficulty, names: Record<ChaseSeat, string>, handoff = false): ChaseState {
  return {
    phase: "lobby", category, difficulty, names, hunter: "B", handoff, tier: null,
    contestantPos: 0, hunterPos: 0, question: null, picks: {}, deadline: 0, used: [], winner: null,
    stats: { rounds: 0, contestant: 0, hunter: 0 }, seq: 0,
  };
}

function nextQuestion(st: ChaseState, now: number): ChaseState {
  const used = new Set(st.used);
  let pool = poolFor(st.category, st.difficulty);
  if (pool.length < 3) pool = poolFor("mix", "mix");
  if (pool.every((q) => used.has(q.id))) used.clear();
  const question = buildQuestion(pool, used);
  if (question) used.add(question.id);
  return { ...st, phase: "question", question, picks: {}, deadline: now + QUESTION_MS, used: [...used].slice(-500), seq: st.seq + 1 };
}

function reveal(st: ChaseState, now: number): ChaseState {
  const correct = st.question?.correct ?? -1;
  const c = st.picks.contestant === correct;
  const h = st.picks.hunter === correct;
  const contestantPos = st.contestantPos + (c ? 1 : 0);
  const hunterPos = st.hunterPos + (h ? 1 : 0);
  const winner: Role | null = hunterPos >= contestantPos ? "hunter" : contestantPos >= HOME ? "contestant" : null;
  return {
    ...st, phase: "reveal", contestantPos, hunterPos, winner, deadline: now + REVEAL_MS, seq: st.seq + 1,
    stats: { rounds: st.stats.rounds + 1, contestant: st.stats.contestant + (c ? 1 : 0), hunter: st.stats.hunter + (h ? 1 : 0) },
  };
}

export function reduceChase(st: ChaseState, a: ChaseAction): ChaseState {
  switch (a.type) {
    case "NAMES":
      return { ...st, names: a.names, seq: st.seq + 1 };
    case "SWAP":
      return st.phase === "lobby" || st.phase === "over" ? { ...st, hunter: otherSeat(st.hunter), seq: st.seq + 1 } : st;
    case "START":
      return st.phase === "lobby" ? { ...st, phase: "offer", seq: st.seq + 1 } : st;
    case "OFFER":
      if (st.phase !== "offer") return st;
      return nextQuestion({ ...st, tier: a.tier, contestantPos: OFFERS[a.tier].start, hunterPos: 0, winner: null }, a.now);
    case "ANSWER": {
      if (st.phase !== "question" || st.picks[a.role] !== undefined || !st.question) return st;
      if (a.index < 0 || a.index >= st.question.options.length) return st;
      const picks = { ...st.picks, [a.role]: a.index };
      const next = { ...st, picks, seq: st.seq + 1 };
      if (picks.contestant !== undefined && picks.hunter !== undefined) return reveal(next, a.now);
      return { ...next, deadline: Math.min(st.deadline, a.now + (st.handoff ? HANDOFF_MS : SECOND_MS)) };
    }
    case "TICK":
      if (st.phase === "question" && a.now >= st.deadline) return reveal(st, a.now);
      if (st.phase === "reveal" && a.now >= st.deadline) {
        return st.winner ? { ...st, phase: "over", seq: st.seq + 1 } : nextQuestion(st, a.now);
      }
      return st;
    case "REMATCH":
      if (st.phase !== "over") return st;
      return {
        ...createChase(st.category, st.difficulty, st.names, st.handoff),
        hunter: a.swap ? otherSeat(st.hunter) : st.hunter, used: st.used, phase: "offer", seq: st.seq + 1,
      };
  }
}

/** What guests may see: no correct answer and no opponent choice before the reveal. */
export function publicChase(st: ChaseState): ChaseState {
  if (st.phase !== "question" || !st.question) return st;
  const hidden: Partial<Record<Role, number>> = {};
  for (const r of ["contestant", "hunter"] as Role[]) if (st.picks[r] !== undefined) hidden[r] = -1;
  return { ...st, question: { ...st.question, correct: -1 }, picks: hidden };
}

/** AI hunter accuracy by difficulty. */
export const aiAccuracy = (d: Difficulty) => (d === "easy" ? 0.82 : d === "hard" ? 0.66 : 0.75);
