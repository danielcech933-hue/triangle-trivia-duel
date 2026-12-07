import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { sfx } from "@/lib/quiz/sfx";
import { categoryOption } from "@/lib/quiz/questions";
import { HOME, OFFERS, TIERS, roleOf, seatOf, type ChaseAction, type ChaseSeat, type ChaseState, type Role } from "@/lib/chase/engine";

const ROLE_NAME: Record<Role, string> = { contestant: "Soutěžící", hunter: "Lovec" };
const ROLE_TEXT: Record<Role, string> = { contestant: "text-player-a", hunter: "text-destructive" };
const LETTERS = ["A", "B", "C"];
const kc = (n: number) => n.toLocaleString("cs-CZ") + " Kč";

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

export function ChaseBoard({ st }: { st: ChaseState }) {
  const gap = st.contestantPos - st.hunterPos;
  return (
    <div className="mx-auto w-full max-w-xs space-y-1.5" aria-label="Herní stůl">
      {Array.from({ length: HOME + 1 }, (_, i) => {
        const h = st.hunterPos === i;
        const c = st.contestantPos === i && st.tier !== null;
        const amount = st.tier ? kc(OFFERS[st.tier].amount) : "";
        return (
          <div key={i} className={cn(
            "flex h-9 items-center justify-center rounded-full border text-sm font-display font-bold transition-all duration-500",
            i === HOME ? "border-success/70 text-success" : "border-border text-muted-foreground",
            h && "border-destructive bg-destructive text-destructive-foreground shadow-[0_0_18px_var(--destructive)]",
            c && !h && "border-player-a bg-player-a text-primary-foreground glow-a",
          )}>
            {h ? (c ? "🎯 Chycen!" : "🐺 " + (st.names[st.hunter] || "Lovec")) : c ? "💰 " + amount : i === 0 ? "Start Lovce" : i === HOME ? "🏦 Domov" : ""}
          </div>
        );
      })}
      {st.tier && st.phase !== "over" && (
        <p className="pt-1 text-center text-xs text-muted-foreground">
          {gap > 0 ? "Lovec je " + gap + (gap === 1 ? " krok" : gap < 5 ? " kroky" : " kroků") + " za soutěžícím" : ""} · do domova {Math.max(0, HOME - st.contestantPos)}
        </p>
      )}
    </div>
  );
}

interface Props {
  st: ChaseState;
  mySeats: ChaseSeat[];
  dispatch: (a: ChaseAction) => void;
  canControl: boolean;
  /** One shared device: answers are entered one after another. */
  local?: boolean;
}

export function ChaseScreen({ st, mySeats, dispatch, canControl, local = false }: Props) {
  const now = useNow(st.phase === "question" || st.phase === "reveal");
  const [myPicks, setMyPicks] = useState<Partial<Record<Role, number>>>({});
  const prevSeq = useRef(-1);
  const qid = st.question?.id ?? "";
  useEffect(() => setMyPicks({}), [qid, st.stats.rounds]);
  useEffect(() => {
    if (st.seq === prevSeq.current) return;
    prevSeq.current = st.seq;
    if (st.phase === "reveal") {
      const mine = mySeats.map((s) => roleOf(st, s));
      const ok = mine.some((r) => st.picks[r] === st.question?.correct);
      if (ok) sfx.correct(); else sfx.wrong();
    }
    if (st.phase === "over") sfx.win();
  }, [st, mySeats]);

  const myRoles = mySeats.map((s) => roleOf(st, s));
  const contestantMine = mySeats.includes(seatOf(st, "contestant"));
  const secs = Math.max(0, Math.ceil((st.deadline - now) / 1000));
  const cat = categoryOption(st.category)?.name;

  const answeringRole: Role | null = st.phase !== "question" ? null
    : local ? (st.picks.contestant === undefined ? "contestant" : st.picks.hunter === undefined ? "hunter" : null)
    : myRoles.find((r) => st.picks[r] === undefined && myPicks[r] === undefined) ?? null;

  const answer = (index: number) => {
    if (!answeringRole) return;
    setMyPicks((p) => ({ ...p, [answeringRole]: index }));
    sfx.pick();
    dispatch({ type: "ANSWER", role: answeringRole, index, now: Date.now() });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-3 py-5 md:py-8">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <Link to="/na-lovu" className="truncate font-display text-xl font-bold">NA <span className="text-destructive">LOVU</span></Link>
        <span className="text-xs text-muted-foreground">{cat}</span>
      </header>

      <div className="grid grid-cols-2 gap-3">
        {(["contestant", "hunter"] as Role[]).map((r) => (
          <div key={r} className={cn("min-w-0 rounded-xl border bg-card/70 p-3", r === "hunter" ? "border-destructive/60" : "border-player-a/60")}>
            <div className={cn("font-display text-xs uppercase tracking-widest", ROLE_TEXT[r])}>{r === "hunter" ? "🐺 " : "🏃 "}{ROLE_NAME[r]}</div>
            <div className="truncate font-bold">{st.names[seatOf(st, r)]}{mySeats.includes(seatOf(st, r)) && !local ? " (ty)" : ""}</div>
            {st.phase === "question" && <div className="text-xs text-muted-foreground">{st.picks[r] !== undefined ? "✓ odpověděl" : "přemýšlí…"}</div>}
          </div>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-[260px_minmax(0,1fr)]">
        <ChaseBoard st={st} />

        <section className="min-h-[260px] rounded-2xl border border-border bg-card/80 p-5">
          {st.phase === "offer" && (
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold">Nabídka Lovce</h2>
              {contestantMine ? (
                <>
                  <p className="text-sm text-muted-foreground">{local ? st.names[seatOf(st, "contestant")] + ", vyber" : "Vyber"} si, s jakou částkou a náskokem půjdeš do souboje.</p>
                  {TIERS.map((t) => (
                    <button key={t} onClick={() => dispatch({ type: "OFFER", tier: t, now: Date.now() })}
                      className={cn("grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-4 text-left transition hover:brightness-125",
                        t === "high" ? "border-destructive/70" : t === "mid" ? "border-primary/70" : "border-success/70")}>
                      <span className="min-w-0"><span className="block font-display font-bold">{OFFERS[t].label}</span><span className="text-xs text-muted-foreground">{OFFERS[t].note}</span></span>
                      <span className="font-display text-lg font-bold">{kc(OFFERS[t].amount)}</span>
                    </button>
                  ))}
                </>
              ) : <p className="text-muted-foreground">Soutěžící vybírá nabídku…</p>}
            </div>
          )}

          {(st.phase === "question" || st.phase === "reveal") && st.question && (
            <div className="space-y-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs text-muted-foreground">
                <span>Otázka {st.stats.rounds + (st.phase === "question" ? 1 : 0)}</span>
                {st.phase === "question" && <span className={cn("font-display text-2xl font-bold", secs <= 5 ? "text-destructive" : "text-foreground")}>{secs}</span>}
              </div>
              <p className="font-display text-lg font-bold leading-snug md:text-xl">{st.question.q}</p>
              {st.phase === "question" && local && answeringRole && (
                <p className={cn("rounded-lg bg-muted px-3 py-2 text-sm font-bold", ROLE_TEXT[answeringRole])}>
                  Odpovídá {ROLE_NAME[answeringRole].toLowerCase()}: {st.names[seatOf(st, answeringRole)]}{answeringRole === "hunter" ? " — soutěžící ať se nedívá" : ""}
                </p>
              )}
              <div className="grid gap-2">
                {st.question.options.map((o, i) => {
                  const revealed = st.phase === "reveal";
                  const isCorrect = revealed && i === st.question!.correct;
                  const who = (["contestant", "hunter"] as Role[]).filter((r) => revealed ? st.picks[r] === i : !local && myPicks[r] === i);
                  return (
                    <button key={i} disabled={!answeringRole} onClick={() => answer(i)}
                      className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-4 py-3 text-left font-bold transition",
                        isCorrect ? "border-success bg-success/20" : revealed && who.length ? "border-destructive bg-destructive/15" : "border-border bg-background/50",
                        answeringRole && "hover:border-primary", !answeringRole && !revealed && "opacity-70")}>
                      <span className="font-display text-primary">{LETTERS[i]}</span>
                      <span className="min-w-0 break-words">{o}</span>
                      <span className="text-xs">{who.map((r) => (r === "hunter" ? "🐺" : "🏃")).join(" ")}</span>
                    </button>
                  );
                })}
              </div>
              {st.phase === "question" && !answeringRole && <p className="text-sm text-muted-foreground">Čeká se na druhou odpověď…</p>}
              {st.phase === "reveal" && st.winner && (
                <p className="font-display text-lg font-bold">{st.winner === "hunter" ? "🐺 Lovec dohnal soutěžícího!" : "🏦 Soutěžící je doma!"}</p>
              )}
            </div>
          )}

          {st.phase === "over" && (
            <div className="space-y-4 text-center">
              <div className="text-5xl">{st.winner === "hunter" ? "🐺" : "🏆"}</div>
              <h2 className={cn("font-display text-3xl font-bold", st.winner && ROLE_TEXT[st.winner])}>
                {st.winner === "hunter" ? "Lovec vyhrál!" : "Soutěžící utekl!"}
              </h2>
              <p className="text-muted-foreground">
                {st.winner === "contestant" && st.tier ? st.names[seatOf(st, "contestant")] + " si odnáší " + kc(OFFERS[st.tier].amount) + "." : st.names[seatOf(st, "hunter")] + " chytil soutěžícího."}
              </p>
              <table className="mx-auto text-sm">
                <tbody>
                  <tr><td className="pr-4 text-left text-muted-foreground">Otázek</td><td className="font-bold">{st.stats.rounds}</td></tr>
                  <tr><td className="pr-4 text-left text-player-a">Soutěžící správně</td><td className="font-bold">{st.stats.contestant}</td></tr>
                  <tr><td className="pr-4 text-left text-destructive">Lovec správně</td><td className="font-bold">{st.stats.hunter}</td></tr>
                </tbody>
              </table>
              {canControl ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <button onClick={() => dispatch({ type: "REMATCH", swap: true })} className="rounded-lg bg-primary py-3 font-display font-bold text-primary-foreground">🔄 Odveta s prohozenými rolemi</button>
                  <button onClick={() => dispatch({ type: "REMATCH", swap: false })} className="rounded-lg border border-border py-3 font-display font-bold">Odveta ve stejných rolích</button>
                </div>
              ) : <p className="text-sm text-muted-foreground">Čeká se, až hostitel spustí odvetu…</p>}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
