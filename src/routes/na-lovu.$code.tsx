import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { shareUrl } from "@/lib/share-link";
import { ChaseScreen } from "@/components/chase/ChaseScreen";
import { useChaseTicker } from "@/components/chase/useChaseTicker";
import { createChase, publicChase, reduceChase, roleOf, type ChaseAction, type ChaseSeat, type ChaseState } from "@/lib/chase/engine";
import { DIFFICULTIES, isCategoryId, type CategoryId, type Difficulty } from "@/lib/quiz/questions";

export const Route = createFileRoute("/na-lovu/$code")({
  head: ({ params }) => ({
    meta: [
      { title: "Na lovu — místnost " + params.code },
      { name: "description", content: "Připoj se do duelu Na lovu: Soutěžící vs. Lovec." },
      { property: "og:title", content: "Pozvánka do hry Na lovu (" + params.code + ")" },
      { property: "og:description", content: "Klikni a zahraj si se mnou Na lovu online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChaseRoom,
});

type Presence = { name: string; role: "host" | "guest"; at: number };

function ChaseRoom() {
  const { code } = Route.useParams();
  const [isHost, setIsHost] = useState(false);
  const [st, setSt] = useState<ChaseState | null>(null);
  const [guestId, setGuestId] = useState<string | null>(null);
  const [peers, setPeers] = useState<{ id: string; p: Presence }[]>([]);
  const [copied, setCopied] = useState(false);
  const ref = useRef<ChaseState | null>(null);
  const chan = useRef<RealtimeChannel | null>(null);
  const guestRef = useRef<string | null>(null);
  const meRef = useRef("");

  const hostDispatch = useCallback((a: ChaseAction) => {
    const cur = ref.current;
    if (!cur) return;
    const next = reduceChase(cur, a);
    if (next === cur) return;
    ref.current = next;
    setSt(next);
    chan.current?.send({ type: "broadcast", event: "state", payload: publicChase(next) });
  }, []);

  useEffect(() => {
    let settings: { cat: CategoryId; difficulty: Difficulty } | null = null;
    try {
      const p = JSON.parse(sessionStorage.getItem("chase:host:" + code) ?? "null") as { cat?: unknown; difficulty?: unknown } | null;
      if (p && isCategoryId(p.cat)) settings = { cat: p.cat, difficulty: DIFFICULTIES.some((d) => d.id === p.difficulty) ? (p.difficulty as Difficulty) : "mix" };
    } catch { /* not host */ }
    const host = settings !== null;
    const name = localStorage.getItem("az:name") || (host ? "Hostitel" : "Hráč");
    const me = sessionStorage.getItem("az:client") ?? crypto.randomUUID();
    sessionStorage.setItem("az:client", me);
    meRef.current = me;
    setIsHost(host);
    if (host) {
      const g = createChase(settings!.cat, settings!.difficulty, { A: name, B: "Čeká se…" });
      ref.current = g;
      setSt(g);
    }
    const ch = supabase.channel("chase-room-" + code, { config: { broadcast: { self: false }, presence: { key: me } } });
    chan.current = ch;
    ch.on("presence", { event: "sync" }, () => {
      const list = Object.entries(ch.presenceState<Presence>()).flatMap(([id, e]) => (e[0] ? [{ id, p: e[0] }] : []));
      setPeers(list);
      if (!host || !ref.current) return;
      const guests = list.filter((x) => x.p.role === "guest").sort((a, b) => a.p.at - b.p.at);
      if (ref.current.phase === "lobby") guestRef.current = guests[0]?.id ?? null;
      setGuestId(guestRef.current);
      ch.send({ type: "broadcast", event: "guest", payload: { id: guestRef.current } });
      const gname = guests.find((x) => x.id === guestRef.current)?.p.name ?? "Čeká se…";
      if (ref.current.phase === "lobby" && ref.current.names.B !== gname) hostDispatch({ type: "NAMES", names: { A: ref.current.names.A, B: gname } });
      else ch.send({ type: "broadcast", event: "state", payload: publicChase(ref.current) });
    });
    ch.on("broadcast", { event: "state" }, ({ payload }) => { if (!host) setSt(payload as ChaseState); });
    ch.on("broadcast", { event: "guest" }, ({ payload }) => { if (!host) setGuestId((payload as { id: string | null }).id); });
    ch.on("broadcast", { event: "hello" }, () => {
      if (host && ref.current) {
        ch.send({ type: "broadcast", event: "guest", payload: { id: guestRef.current } });
        ch.send({ type: "broadcast", event: "state", payload: publicChase(ref.current) });
      }
    });
    ch.on("broadcast", { event: "action" }, ({ payload }) => {
      const cur = ref.current;
      if (!host || !cur) return;
      const { from, action } = payload as { from: string; action: ChaseAction };
      if (from !== guestRef.current) return;
      const role = roleOf(cur, "B");
      if (action.type === "SWAP") hostDispatch({ type: "SWAP" });
      else if (action.type === "OFFER" && role === "contestant") hostDispatch({ type: "OFFER", tier: action.tier, now: Date.now() });
      else if (action.type === "ANSWER") hostDispatch({ type: "ANSWER", role, index: Number(action.index), now: Date.now() });
    });
    ch.subscribe(async (status) => {
      if (status !== "SUBSCRIBED") return;
      await ch.track({ name, role: host ? "host" : "guest", at: Date.now() } satisfies Presence);
      if (!host) ch.send({ type: "broadcast", event: "hello", payload: {} });
    });
    return () => { void supabase.removeChannel(ch); chan.current = null; };
  }, [code, hostDispatch]);

  const guestDispatch = useCallback((action: ChaseAction) => {
    chan.current?.send({ type: "broadcast", event: "action", payload: { from: meRef.current, action } });
  }, []);
  useChaseTicker(st, hostDispatch, isHost);

  const mySeat: ChaseSeat | null = isHost ? "A" : guestId === meRef.current ? "B" : null;
  const guestOnline = !!guestId && (guestId === meRef.current || peers.some((x) => x.id === guestId));
  const hostOnline = isHost || peers.some((x) => x.p.role === "host");
  const dispatch = isHost ? hostDispatch : guestDispatch;

  if (!st || st.phase === "lobby") {
    const link = typeof window !== "undefined" ? shareUrl("/na-lovu/" + code) : "";
    return (
      <main className="mx-auto max-w-md space-y-5 px-4 py-12 text-center">
        <Link to="/na-lovu" className="font-display text-xl font-bold">NA <span className="text-destructive">LOVU</span></Link>
        <div className="rounded-2xl border border-border bg-card/70 p-6">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Kód místnosti</div>
          <div className="mt-1 font-display text-5xl font-bold tracking-[0.3em] text-destructive">{code}</div>
          <button onClick={() => { void navigator.clipboard.writeText(link); setCopied(true); }} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm">
            {copied ? "Odkaz zkopírován ✓" : "Zkopírovat odkaz pro soupeře"}
          </button>
        </div>
        {st ? (
          <>
            <div className="space-y-2 text-left">
              {(["A", "B"] as ChaseSeat[]).map((s) => {
                const role = roleOf(st, s);
                const online = s === "A" ? hostOnline : guestOnline;
                return (
                  <div key={s} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3">
                    <div className="min-w-0">
                      <div className={"font-display text-xs uppercase tracking-widest " + (role === "hunter" ? "text-destructive" : "text-player-a")}>{role === "hunter" ? "🐺 Lovec" : "🏃 Soutěžící"}</div>
                      <div className="truncate font-bold">{st.names[s]}{s === mySeat ? " (ty)" : ""}</div>
                    </div>
                    <span className={online ? "text-success" : "text-muted-foreground"}>{online ? "● připraven" : "○ čeká"}</span>
                  </div>
                );
              })}
            </div>
            {mySeat && <button onClick={() => dispatch({ type: "SWAP" })} className="w-full rounded-lg border border-destructive/60 py-3 font-display font-bold">🔄 Prohodit role</button>}
            {isHost ? (
              <button disabled={!guestOnline} onClick={() => hostDispatch({ type: "START" })} className="w-full rounded-lg bg-destructive py-3 font-display text-lg font-bold text-destructive-foreground disabled:opacity-40">
                {guestOnline ? "Začít hru" : "Čekám na soupeře…"}
              </button>
            ) : <p className="text-muted-foreground">{mySeat ? "Jsi připojen. Hostitel spustí hru." : "Místnost je plná, můžeš jen sledovat."}</p>}
          </>
        ) : <p className="text-sm text-muted-foreground">{hostOnline ? "Načítám místnost…" : "Připojuji… (hostitel zatím není v místnosti)"}</p>}
      </main>
    );
  }

  return (
    <>
      {(!hostOnline || !guestOnline) && <div className="fixed inset-x-0 top-0 z-50 bg-destructive py-1 text-center text-sm text-destructive-foreground">Soupeř se odpojil — čekáme na návrat…</div>}
      <ChaseScreen st={st} mySeats={mySeat ? [mySeat] : []} dispatch={dispatch} canControl={isHost} />
    </>
  );
}
