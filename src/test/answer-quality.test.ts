import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/lib/quiz/questions";
import { answerAliases, clearPrompt } from "@/lib/quiz/quality";
import { isCorrect } from "@/lib/quiz/validate";
import { createGame, reduce } from "@/lib/quiz/engine";

describe("common animal answers", () => {
  it("accepts zebra for zebra stepní throughout the playable bank", () => {
    const zebras = QUESTIONS.filter(q => q.answers.includes("zebra stepní"));
    expect(zebras.length).toBeGreaterThan(0);
    for (const question of zebras) {
      expect(isCorrect("zebra", question.answers)).toBe(true);
      expect(isCorrect("  ZEBRA  ", question.answers)).toBe(true);
    }
  });
  it("awards a cell for zebra through the real game reducer", () => {
    const question = QUESTIONS.find(q => q.answers.includes("zebra stepní"));
    if (!question) throw new Error("Missing zebra question");
    let game = createGame("zvirata", {}, false, { players: 2 });
    game = reduce(game, { type: "PICK", seat: "A", index: 0 });
    game = { ...game, question };
    game = reduce(game, { type: "ANSWER", seat: "A", text: "zebra" });
    expect(game.cells[0]).toBe("A");
  });
  it("does not accept an unrelated animal", () => {
    expect(isCorrect("žirafa", ["zebra stepní", "zebra"])).toBe(false);
  });
  it("does not accept generic chemical or personal-name fragments", () => {
    expect(answerAliases("kyselina sírová", "Která kyselina?", "veda")).toEqual([]);
    expect(isCorrect("kyselina", ["kyselina sírová"])).toBe(false);
    expect(isCorrect("Albert", ["Albert Einstein"])).toBe(false);
  });
  it("keeps questions explicitly requiring a species precise", () => {
    expect(answerAliases("zebra stepní", "Který konkrétní druh zebry?", "zvirata")).toEqual([]);
  });
});

describe("question quality rules", () => {
  it("excludes open-ended feature questions", () => {
    expect(clearPrompt("Jakou zajímavou vlastností je znám lev?", ["žije ve smečkách"])).toBeNull();
    expect(clearPrompt("S jakou technologií nebo konstrukční zvláštností je spojena automobilka Toyota?", ["hybridní pohon"])).toBeNull();
  });
});