import { QRCodeSVG } from "qrcode.react";
import type { BeerRoomSnapshot } from "@/lib/quiz/beer";

interface Props {
  snapshot: BeerRoomSnapshot;
  inviteUrl: string;
  isHost: boolean;
  busy: boolean;
  onStart: () => void;
  onReveal: () => void;
  onExit: () => void;
}

/** Big-screen view for a TV: never shows the secret word, only public game state. */
export function TvView({ snapshot, inviteUrl, isHost, busy, onStart, onReveal, onExit }: Props) {
  const game = snapshot.state;
  const closed = game.phase === "closed" || !!snapshot.closed_at;
  const describer = snapshot.players.find((p) => p.id === game.describer_id);
  const ranked = [...snapshot.players].sort((a, b) => b.score - a.score);
  const headline = closed
    ? (game.winner_name ? "🏆 " + game.winner_name + " vyhrává!" : "Partie skončila")
    : game.phase === "lobby" ? "Připojte se ke stolu"
    : game.phase === "describe" ? (describer?.name || "Hráč") + " popisuje slovo"
    : game.phase === "guess" ? "Hádejte na mobilech!"
    : "Kolo " + game.round + " · výsledek";

  return <div className="fixed inset-0 z-50 overflow-auto bg-background p-6 md:p-10">
    <div className="mx-auto grid h-full max-w-[1800px] gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="flex flex-col items-center justify-center rounded-3xl border border-amber-500/30 bg-linear-to-br from-amber-500/15 via-card to-card p-8 text-center">
        <p className="text-lg font-bold uppercase tracking-[0.3em] text-amber-500 md:text-2xl">🍺 Pivní kvíz · {game.phase === "lobby" ? "místnost" : "kolo " + game.round}</p>
        <h1 className="mt-4 font-display text-5xl font-black md:text-7xl">{headline}</h1>
        {game.phase === "lobby" && !closed && (
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="rounded-2xl bg-white p-4"><QRCodeSVG value={inviteUrl} size={260} /></div>
            <div className="text-xl text-muted-foreground md:text-2xl">Naskenuj mobilem nebo zadej kód</div>
            <div className="font-display text-6xl font-black tracking-[0.2em] text-amber-500 md:text-8xl">{snapshot.code}</div>
          </div>
        )}
        {game.phase === "result" && (
          <div className="mt-8">
            <div className="text-xl uppercase tracking-widest text-muted-foreground">Správná odpověď</div>
            <div className="mt-2 break-words font-display text-6xl font-black text-amber-500 md:text-8xl">{game.answer || "—"}</div>
            <p className="mt-4 text-2xl font-semibold md:text-3xl">{game.winner_name ? "Bod získává " + game.winner_name : "Tentokrát bez bodu"}</p>
          </div>
        )}
        {game.phase === "guess" && game.guesses.length > 0 && (
          <div className="mt-8 w-full max-w-2xl space-y-2 text-left text-2xl">
            {game.guesses.slice(-5).map((g, i) => <div key={g.player_id + i} className="flex justify-between gap-4 rounded-xl bg-muted/40 px-5 py-3">
              <span className="min-w-0 truncate">{g.player_name}: {g.guess}</span>
              <span className={g.correct ? "font-bold text-green-500" : "text-muted-foreground"}>{g.correct ? "✓" : "×"}</span>
            </div>)}
          </div>
        )}
      </section>

      <section className="flex flex-col rounded-3xl border border-border bg-card p-8">
        <h2 className="font-display text-4xl font-black">Pořadí</h2>
        <div className="mt-6 grid gap-3">
          {ranked.map((p, i) => <div key={p.id} className={"grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border px-5 py-4 " + (p.id === game.describer_id && !closed ? "border-amber-500/60 bg-amber-500/10" : "border-border bg-muted/30")}>
            <span className="font-display text-3xl font-black text-muted-foreground">{i + 1}.</span>
            <span className="truncate text-3xl font-bold">{p.name}</span>
            <span className="font-display text-4xl font-black tabular-nums text-amber-500">{p.score}</span>
          </div>)}
        </div>
        <div className="mt-auto flex flex-wrap gap-3 pt-8">
          {isHost && !closed && game.phase === "lobby" && <button disabled={busy || snapshot.players.length < 2} onClick={onStart} className="rounded-xl bg-amber-500 px-6 py-4 text-xl font-black text-black disabled:opacity-40">{snapshot.players.length < 2 ? "Čekám na hráče…" : "Spustit kvíz"}</button>}
          {isHost && !closed && game.phase === "result" && <button disabled={busy} onClick={onStart} className="rounded-xl bg-amber-500 px-6 py-4 text-xl font-black text-black disabled:opacity-40">Další slovo →</button>}
          {isHost && !closed && game.phase === "guess" && <button disabled={busy} onClick={onReveal} className="rounded-xl border border-amber-500/50 px-6 py-4 text-xl font-bold disabled:opacity-40">Odhalit slovo</button>}
          <button onClick={onExit} className="rounded-xl border border-border px-6 py-4 text-xl">Ukončit režim TV</button>
        </div>
      </section>
    </div>
  </div>;
}
