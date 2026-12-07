import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CATEGORY_OPTIONS, DIFFICULTIES, type CategoryId, type Difficulty } from "@/lib/quiz/questions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/na-lovu/")({
  head: () => ({
    meta: [
      { title: "Na lovu — duel Soutěžící vs. Lovec" },
      { name: "description", content: "Kvízový duel podle Na lovu: jeden hraje za Lovce, druhý utíká do domova. Online, na jednom mobilu i proti AI." },
      { property: "og:title", content: "Na lovu — duel Soutěžící vs. Lovec" },
      { property: "og:description", content: "Uteč Lovci po 7 krocích. Otázky A, B, C, online místnost s prohozením rolí." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChaseMenu,
});

function ChaseMenu() {
  const [cat, setCat] = useState<CategoryId>("mix");
  const [difficulty, setDifficulty] = useState<Difficulty>("mix");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  useEffect(() => setName(localStorage.getItem("az:name") ?? ""), []);
  const saveName = (fallback: string) => localStorage.setItem("az:name", name.trim() || fallback);

  const create = () => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const c = Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    saveName("Hostitel");
    sessionStorage.setItem("chase:host:" + c, JSON.stringify({ cat, difficulty }));
    void navigate({ to: "/na-lovu/$code", params: { code: c } });
  };
  const join = () => {
    const v = code.trim().toUpperCase();
    if (v.length < 4) return;
    saveName("Hráč");
    void navigate({ to: "/na-lovu/$code", params: { code: v } });
  };

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <div>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Zpět na AZ Duel</Link>
        <h1 className="mt-2 font-display text-5xl font-bold">NA <span className="text-destructive">LOVU</span></h1>
        <p className="mt-2 max-w-xl text-muted-foreground">Jeden hraje za Lovce, druhý za soutěžícího. Soutěžící vybere nabídku a utíká po 7 krocích domů. Správná odpověď = krok dolů. Když ho Lovec dožene, je konec.</p>
      </div>

      <section>
        <h2 className="font-display text-sm uppercase tracking-widest text-muted-foreground">1 · Téma otázek</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {CATEGORY_OPTIONS.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id as CategoryId)}
              className={cn("rounded-xl border bg-card/70 p-3 text-left text-sm", cat === c.id ? "border-destructive ring-2 ring-destructive/40" : "border-border")}>
              <span className="mr-1">{c.icon}</span><span className="font-bold">{c.name}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {DIFFICULTIES.map((d) => (
            <button key={d.id} onClick={() => setDifficulty(d.id)}
              className={cn("rounded-xl border p-3 text-left text-sm font-bold", difficulty === d.id ? "border-destructive ring-2 ring-destructive/40 bg-card" : "border-border bg-card/50")}>{d.name}</button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-sm uppercase tracking-widest text-muted-foreground">2 · Hra</h2>
        <label className="block max-w-sm text-sm text-muted-foreground">Tvoje přezdívka
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 16))} placeholder="Např. Chmelák"
            className="mt-1 w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-foreground" />
        </label>
        <div className="grid gap-3 md:grid-cols-3">
          <button onClick={create} className="rounded-xl border border-destructive/60 bg-card/70 p-5 text-left hover:brightness-125">
            <div className="font-display text-xl font-bold text-destructive">Online místnost</div>
            <div className="text-sm text-muted-foreground">Pošli odkaz kamarádovi. V místnosti si můžete prohodit, kdo je Lovec.</div>
          </button>
          <Link to="/na-lovu/hra" search={{ mode: "local", cat, difficulty }} onClick={() => saveName("Hráč 1")} className="rounded-xl border border-player-a/60 bg-card/70 p-5 hover:brightness-125">
            <div className="font-display text-xl font-bold text-player-a">Na jednom mobilu</div>
            <div className="text-sm text-muted-foreground">Odpovídáte postupně a předáváte si telefon.</div>
          </Link>
          <Link to="/na-lovu/hra" search={{ mode: "ai", cat, difficulty }} onClick={() => saveName("Hráč")} className="rounded-xl border border-primary/60 bg-card/70 p-5 hover:brightness-125">
            <div className="font-display text-xl font-bold text-primary">Proti AI Lovci</div>
            <div className="text-sm text-muted-foreground">Trénink proti počítačovému Lovci.</div>
          </Link>
        </div>
        <div className="flex max-w-sm gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={5} placeholder="KÓD MÍSTNOSTI"
            className="min-w-0 flex-1 rounded-lg border border-input bg-background/60 px-3 py-2 font-display tracking-[0.2em]" />
          <button onClick={join} className="rounded-lg bg-destructive px-4 font-display font-bold text-destructive-foreground">Připojit</button>
        </div>
      </section>
    </main>
  );
}
