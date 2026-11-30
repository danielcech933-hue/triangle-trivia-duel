import { cellCount, findWin, rowsFor, SEATS, type Cell, type Seat } from "./board";
import { poolFor, type BaseCategory, type CategoryId, type Difficulty, type Question, type QDiff } from "./questions";
import { isCorrect } from "./validate";

export const ANSWER_SECONDS = 30;
export const STEAL_SECONDS = 20;
export const RESULT_MS = 3000;

export type Attempt = "first" | "steal" | "black";
export type Phase = "lobby" | "pick" | "question" | "result" | "over";

export interface PublicQuestion { id: string; cat: Question["cat"]; q: string; letter: string; answers: string[]; diff: QDiff }
export interface SeatStats { correct: number; wrong: number; fastest: number | null }
export interface CategoryStats { asked: number; correct: number }

export interface GameState {
  seq: number;
  category: CategoryId;
  difficulty: Difficulty;
  players: 2 | 3 | 4 | 5 | 6;
  seats: Seat[];
  names: Record<Seat, string>;
  cells: Cell[];
  turn: Seat;
  phase: Phase;
  cellIdx: number | null;
  question: PublicQuestion | null;
  answering: Seat;
  attempt: Attempt;
  tried: Seat[];
  deadline: number;
  lastResult: { ok: boolean; by: Seat; text: string; attempt: Attempt; timeout: boolean } | null;
  resolvedAt: number;
  used: string[];
  winner: Seat | null;
  winPath: number[];
  stats: Record<Seat, SeatStats>;
  categoryStats: Partial<Record<BaseCategory, CategoryStats>>;
  askedAt: number;
  startedAt: number;
  rounds: number;
}

export type Action =
  | { type: "START" }
  | { type: "PICK"; seat: Seat; index: number }
  | { type: "ANSWER"; seat: Seat; text: string }
  | { type: "TIMEOUT" }
  | { type: "NEXT" }
  | { type: "RESET" }
  | { type: "NAMES"; names: Record<Seat, string> };

export interface GameOptions { difficulty?: Difficulty; players?: 2 | 3 | 4 | 5 | 6 }
export const nextSeat = (seats: Seat[], s: Seat): Seat => seats[(seats.indexOf(s) + 1) % seats.length]!;
export const other = (s: Seat): Seat => (s === "A" ? "B" : "A");
const emptyStats = (): SeatStats => ({ correct: 0, wrong: 0, fastest: null });

export function createGame(category: CategoryId, names: Partial<Record<Seat, string>>, lobby = false, opts: GameOptions = {}): GameState {
  const players = opts.players ?? 2;
  const seats = SEATS.slice(0, players);
  return {
    seq: 0, category, difficulty: opts.difficulty ?? "easy", players, seats,
    names: {
      A: names.A ?? "Hráč 1", B: names.B ?? "Hráč 2", C: names.C ?? "Hráč 3",
      D: names.D ?? "Hráč 4", E: names.E ?? "Hráč 5", F: names.F ?? "Hráč 6",
    },
    cells: Array<Cell>(cellCount(rowsFor(players))).fill(null),
    turn: "A", phase: lobby ? "lobby" : "pick",
    cellIdx: null, question: null, answering: "A", attempt: "first", tried: [], deadline: 0,
    lastResult: null, resolvedAt: 0, used: [], winner: null, winPath: [],
    stats: { A: emptyStats(), B: emptyStats(), C: emptyStats(), D: emptyStats(), E: emptyStats(), F: emptyStats() },
    categoryStats: {},
    askedAt: 0, startedAt: Date.now(), rounds: 0,
  };
}

function questionKey(q: Question): string {
  const normalized = q.q
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return "question:" + normalized;
}

const DRAW_POOLS = new Map<string, Question[]>();
function cachedPool(category: CategoryId, difficulty: Difficulty): Question[] {
  const key = category + "|" + difficulty;
  let value = DRAW_POOLS.get(key);
  if (!value) {
    value = poolFor(category, difficulty);
    DRAW_POOLS.set(key, value);
  }
  return value;
}

function draw(state: GameState): { q: Question; used: string[] } {
  const selected = cachedPool(state.category, state.difficulty);
  const sameCategory = cachedPool(state.category, "mix");
  const everything = cachedPool("mix", "mix");
  const fallback = everything.length ? everything : cachedPool("gaming", "mix");
  const usedSet = new Set(state.used);

  // Preserve the chosen category and difficulty while they still have unused
  // questions. When that smaller pool runs out, continue with the rest of the
  // category, then the whole bank instead of restarting a depleted pool.
  const pools = [...new Set([selected, sameCategory, fallback])];
  let available: Question[] = [];
  for (const pool of pools) {
    const next = pool.filter((q) => !usedSet.has(q.id));
    if (next.length > 0) {
      available = next;
      break;
    }
  }

  // Never reset the used-question ledger during a game: a full bank should
  // cover even the largest 406-cell board without repeating a prompt.
  if (available.length === 0) throw new Error("Došly otázky bez opakování. Zvol jinou kategorii nebo ukonči partii.");

  const q = available[Math.floor(Math.random() * available.length)];
  if (!q) throw new Error("Databáze otázek je prázdná.");
  return { q, used: [...state.used, q.id] };
}

export function reduce(s: GameState, a: Action, now = Date.now()): GameState {
  const n = (patch: Partial<GameState>): GameState => ({ ...s, ...patch, seq: s.seq + 1 });
  switch (a.type) {
    case "NAMES": return n({ names: a.names });
    case "START":
      if (s.phase !== "lobby") return s;
      return n({ phase: "pick", startedAt: now });
    case "RESET": {
      const g = createGame(s.category, s.names, false, { difficulty: s.difficulty, players: s.players });
      return { ...g, used: s.used, seq: s.seq + 1, turn: s.winner ? nextSeat(s.seats, s.winner) : "A" };
    }
    case "PICK": {
      if (s.phase !== "pick" || a.seat !== s.turn) return s;
      const c = s.cells[a.index];
      if (c === undefined || (c !== null && c !== "X")) return s;
      const { q, used } = draw(s);
      return n({
        phase: "question", cellIdx: a.index, used,
        question: { id: q.id, cat: q.cat, q: q.q, letter: q.letter, answers: q.answers, diff: q.diff },
        answering: s.turn, attempt: c === "X" ? "black" : "first", tried: [],
        deadline: now + ANSWER_SECONDS * 1000, askedAt: now, lastResult: null,
      });
    }
    case "ANSWER":
    case "TIMEOUT": {
      if (s.phase !== "question" || !s.question || s.cellIdx === null) return s;
      if (a.type === "ANSWER" && a.seat !== s.answering) return s;
      if (a.type === "TIMEOUT" && now < s.deadline) return s;
      const text = a.type === "ANSWER" ? a.text : "";
      const ok = a.type === "ANSWER" && isCorrect(a.text, s.question.answers);
      const by = s.answering;
      const stats = { ...s.stats, [by]: { ...s.stats[by] } };
      if (ok) {
        stats[by].correct++;
        const t = now - s.askedAt;
        if (s.attempt !== "steal" && (stats[by].fastest === null || t < stats[by].fastest!)) stats[by].fastest = t;
      } else stats[by].wrong++;
      const lastResult = { ok, by, text, attempt: s.attempt, timeout: a.type === "TIMEOUT" };
      const cells = [...s.cells];
      if (!ok) {
        if (s.players >= 3) {
          // In three-to-six-player games only the player who picked the cell
          // answers. A miss or timeout closes it as black; NEXT gives the
          // following player a fresh pick.
          cells[s.cellIdx] = "X";
        } else {
          const tried = [...s.tried, by];
          if (s.attempt === "black") {
            cells[s.cellIdx] = other(by);
          } else {
            if (s.seats.some((x) => !tried.includes(x))) {
              return n({ stats, lastResult, tried, attempt: "steal", answering: orderedNext(s, tried), deadline: now + STEAL_SECONDS * 1000 });
            }
            cells[s.cellIdx] = "X";
          }
        }
      } else cells[s.cellIdx] = by;
      const categoryStats = { ...s.categoryStats };
      const previousCategoryStats = categoryStats[s.question.cat] ?? { asked: 0, correct: 0 };
      categoryStats[s.question.cat] = {
        asked: previousCategoryStats.asked + 1,
        correct: previousCategoryStats.correct + (ok ? 1 : 0),
      };
      let winner: Seat | null = null;
      let winPath: number[] = [];
      for (const seat of s.seats) { const w = findWin(cells, seat); if (w) { winner = seat; winPath = w; break; } }
      return n({ stats, categoryStats, lastResult, cells, phase: "result", resolvedAt: now, winner, winPath, rounds: s.rounds + 1 });
    }
    case "NEXT": {
      if (s.phase !== "result") return s;
      if (s.winner) return n({ phase: "over" });
      return n({ phase: "pick", turn: nextSeat(s.seats, s.turn), cellIdx: null, question: null, tried: [] });
    }
  }
}

function orderedNext(s: GameState, tried: Seat[]): Seat {
  let cur = s.answering;
  for (let i = 0; i < s.seats.length; i++) { cur = nextSeat(s.seats, cur); if (!tried.includes(cur)) return cur; }
  return cur;
}

export function publicState(s: GameState): GameState {
  if (s.phase === "question" && s.question) return { ...s, question: { ...s.question, answers: [] } };
  return s;
}
