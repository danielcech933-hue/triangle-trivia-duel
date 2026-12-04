/** Explicit aliases, not arbitrary first-word matching (e.g. kyselina is not sírová). */
const ANIMAL_NAMES = new Set([
  "zebra", "medvěd", "slon", "žirafa", "nosorožec", "hroch", "lev", "tygr",
  "gepard", "levhart", "jaguár", "vlk", "liška", "rys", "bobr", "vydra",
  "ježek", "veverka", "klokan", "koala", "panda", "gorila", "šimpanz",
  "orangutan", "delfín", "velryba", "žralok", "krokodýl", "aligátor",
  "tučňák", "pštros", "plameňák", "pelikán", "orel", "sokol", "sova",
]);

export function answerAliases(answer: string, prompt: string, category: string): string[] {
  const words = answer.trim().toLocaleLowerCase("cs-CZ").split(/\s+/);
  const first = words[0];
  // Keep species-identification questions precise; ordinary animal clues accept the common name.
  if (category !== "zvirata" || words.length !== 2 || !first || !ANIMAL_NAMES.has(first)
    || /přesn|konkrétní druh|poddruh|latinsk|vědecký název|který druh zebry/i.test(prompt)) return [];
  return [first];
}

export function clearPrompt(prompt: string, answers: string[]): string | null {
  // Open-ended "interesting feature" and unspecified brand-technology questions
  // have many valid answers, so they must not be automatically marked wrong.
  if (/^Jakou zajímavou vlastností je znám|^S jakou technologií nebo konstrukční zvláštností/i.test(prompt)) return null;
  const primary = answers[0]?.toLocaleLowerCase("cs-CZ");
  if (primary === "zebra stepní") {
    if (/ze skupiny/.test(prompt)) return "Jak se jmenuje africký příbuzný koně s černobílými pruhy, který se živí trávou?";
    if (/má vlastnost/.test(prompt)) return "Které africké zvíře má černobílé pruhy, jejichž vzor je u každého jedince jiný?";
    if (/z prostředí/.test(prompt)) return "Které pruhované zvíře běžně žije na afrických travnatých pláních?";
    if (/z oblasti/.test(prompt)) return "Který africký lichokopytník připomíná koně a má černobílé pruhy?";
  }
  return prompt
    .replace(/^Který druh má vlastnost (.+) a přirozeně se vyskytuje v oblasti (.+)\?$/, 'Kterému živočichovi odpovídá tento popis: „$1“? Oblast výskytu: $2.')
    .replace(/^Který druh z prostředí (.+) je znám vlastností (.+)\?$/, 'Který živočich odpovídá popisu „$2“? Přirozené prostředí: $1.')
    .replace(/^Který živočich ze skupiny (.+) žije v prostředí (.+) a živí se potravou (.+)\?$/, 'Urči živočicha podle údajů: skupina – $1; prostředí – $2; potrava – $3.')
    .replace(/^Který živočich z oblasti (.+) patří do skupiny (.+) a žije v (.+)\?$/, 'Urči živočicha: oblast výskytu – $1; skupina – $2; prostředí – $3.')
    .replace(/^Který živočich z oblasti (.+) patří mezi (.+) a živí se (.+)\?$/, 'Urči živočicha: oblast výskytu – $1; skupina – $2; potrava – $3.')
    .replace(/^Která automobilka ze země (.+) vyrábí model (.+)\?$/, 'Která automobilka vyrábí model $2? Země původu: $1.');
}