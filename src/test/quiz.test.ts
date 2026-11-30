import { describe, expect, it } from "vitest";
import { cellCount, findWin, idx, rowsFor, type Cell } from "@/lib/quiz/board";
import { createGame, reduce } from "@/lib/quiz/engine";
import { CATEGORIES, PACKS, QUESTIONS, poolFor, shortenAnswer } from "@/lib/quiz/questions";
import { isCorrect } from "@/lib/quiz/validate";

describe("answer validation", () => {
  it("ignores diacritics, case and spaces", () => expect(isCorrect("  zELEZNY ", ["Železný"])).toBe(true));
  it("tolerates a small typo", () => expect(isCorrect("Schwarzeneger", ["Schwarzenegger"])).toBe(true));
  it("accepts a surname alone", () => expect(isCorrect("djokovic", ["Novak Djoković"])).toBe(true));
  it("rejects answers longer than two words", () => expect(isCorrect("New Zealand and Australia", ["New Zealand"])).toBe(false));
  it("shortens a long answer to at most two words", () => {
    expect(shortenAnswer("cenný papír představující podíl ve společnosti", "Co označuje pojem akcie?").split(/\s+/)).toHaveLength(2);
  });
  it("rejects a wrong answer", () => expect(isCorrect("Praha", ["Paříž"])).toBe(false));
});

describe("pyramid win", () => {
  it("bottom row alone connects all three sides on the 28-cell board", () => {
    const cells: Cell[] = Array(28).fill(null);
    for (let c = 0; c < 7; c++) cells[idx(6, c)] = "A";
    expect(findWin(cells, "A")).not.toBeNull();
  });
  it("left edge only is not a win", () => {
    const cells: Cell[] = Array(28).fill(null);
    for (let r = 0; r < 6; r++) cells[idx(r, 0)] = "B";
    expect(findWin(cells, "B")).toBeNull();
  });
  it("bottom row connects all three sides on the 55-cell board", () => {
    const cells: Cell[] = Array(55).fill(null);
    for (let c = 0; c < 10; c++) cells[idx(9, c)] = "C";
    expect(findWin(cells, "C")).not.toBeNull();
  });
});

describe("expanded player counts", () => {
  it("uses the requested board sizes from two through six players", () => {
    const expected = new Map([[2, 28], [3, 55], [4, 105], [5, 210], [6, 406]]);
    for (const [players, cells] of expected) {
      expect(cellCount(rowsFor(players))).toBe(cells);
      const game = createGame("mix", {}, false, { players: players as 2 | 3 | 4 | 5 | 6 });
      expect(game.seats).toHaveLength(players);
      expect(game.cells).toHaveLength(cells);
    }
  });

  it("lets all six players take turns and closes a missed cell as black", () => {
    let game = createGame("mix", {}, false, { players: 6 });
    expect(game.seats).toEqual(["A", "B", "C", "D", "E", "F"]);
    for (let round = 0; round < 6; round++) {
      const current = game.turn;
      game = reduce(game, { type: "PICK", seat: current, index: round });
      expect(game.answering).toBe(current);
      const other = current === "A" ? "B" : "A";
      expect(reduce(game, { type: "ANSWER", seat: other, text: "wrong" })).toBe(game);
      game = reduce(game, { type: "ANSWER", seat: current, text: "__wrong_answer__" });
      expect(game.phase).toBe("result");
      expect(game.cells[round]).toBe("X");
      game = reduce(game, { type: "NEXT" });
    }
    expect(game.turn).toBe("A");
  });
});

describe("two-player rules", () => {
  it("wrong answer then wrong steal turns the cell black", () => {
    let s = createGame("sport", { A: "a", B: "b" });
    s = reduce(s, { type: "PICK", seat: "A", index: 0 });
    s = reduce(s, { type: "ANSWER", seat: "A", text: "zzzz" });
    expect(s.answering).toBe("B");
    s = reduce(s, { type: "ANSWER", seat: "B", text: "zzzz" });
    expect(s.cells[0]).toBe("X");
  });
  it("wrong answer on a black cell gives it to the opponent", () => {
    let s = createGame("sport", { A: "a", B: "b" });
    s = { ...s, cells: s.cells.map((c, i) => (i === 3 ? "X" : c)) };
    s = reduce(s, { type: "PICK", seat: "A", index: 3 });
    s = reduce(s, { type: "ANSWER", seat: "A", text: "zzzz" });
    expect(s.cells[3]).toBe("B");
  });
});

describe("expanded question bank", () => {
  it("keeps every answer within the two-word limit", () => {
    for (const question of QUESTIONS) {
      expect(question.answers.length, question.q).toBeGreaterThan(0);
      for (const answer of question.answers) {
        expect(answer.trim().split(/\s+/).filter(Boolean).length, question.q + " -> " + answer).toBeLessThanOrEqual(2);
      }
    }
  });


  it("provides at least 500 unique questions in every playable category", () => {
    for (const category of CATEGORIES.filter((item) => item.id !== "mix")) {
      const pool = poolFor(category.id, "mix");
      expect(pool.length, category.id).toBeGreaterThanOrEqual(500);
      expect(new Set(pool.map((question) => question.q)).size, category.id).toBe(pool.length);
    }
  });

  it("offers populated themed packs and all three difficulty levels", () => {
    for (const pack of PACKS) {
      expect(poolFor(pack.id, "mix").length, pack.id).toBeGreaterThanOrEqual(500);
    }
    for (const category of CATEGORIES.filter((item) => item.id !== "mix")) {
      expect(poolFor(category.id, "easy").length, category.id + " easy").toBeGreaterThan(0);
      expect(poolFor(category.id, "medium").length, category.id + " medium").toBeGreaterThan(0);
      expect(poolFor(category.id, "hard").length, category.id + " hard").toBeGreaterThan(0);
    }
  });

  it("runs a complete 406-cell six-player game without repeating any question", () => {
    let game = createGame("mix", {}, false, { players: 6, difficulty: "mix" });
    const used = new Set<string>();
    for (let index = 0; index < 406; index++) {
      game = reduce(game, { type: "PICK", seat: game.turn, index });
      expect(game.phase).toBe("question");
      const questionId = game.question!.id;
      expect(used.has(questionId)).toBe(false);
      used.add(questionId);
      game = reduce(game, { type: "ANSWER", seat: game.answering, text: "__not_a_real_answer__" });
      expect(game.phase).toBe("result");
      game = reduce(game, { type: "NEXT" });
    }
    expect(used.size).toBe(406);
  }, 20000);
});

describe("three-player rules", () => {
  it("lets only the selected player answer and advances to a new cell after a miss", () => {
    let s = createGame("mix", { A: "A", B: "B", C: "C" }, false, { players: 3, difficulty: "mix" });
    expect(s.cells).toHaveLength(55);
    s = reduce(s, { type: "PICK", seat: "A", index: 0 });

    const rejectedOtherPlayerAnswer = reduce(s, { type: "ANSWER", seat: "B", text: "wrong" });
    expect(rejectedOtherPlayerAnswer).toBe(s);

    s = reduce(s, { type: "ANSWER", seat: "A", text: "definitely wrong" });
    expect(s.phase).toBe("result");
    expect(s.cells[0]).toBe("X");
    expect(s.answering).toBe("A");

    s = reduce(s, { type: "NEXT" });
    expect(s.phase).toBe("pick");
    expect(s.turn).toBe("B");

    s = reduce(s, { type: "PICK", seat: "B", index: 1 });
    expect(s.phase).toBe("question");
    expect(s.answering).toBe("B");
    expect(s.cellIdx).toBe(1);
  });

  it("keeps a black cell black after one failed answer in a three-player game", () => {
    let s = createGame("mix", { A: "A", B: "B", C: "C" }, false, { players: 3 });
    s = { ...s, cells: s.cells.map((cell, i) => (i === 4 ? "X" : cell)) };
    s = reduce(s, { type: "PICK", seat: "A", index: 4 });
    s = reduce(s, { type: "ANSWER", seat: "A", text: "wrong" });
    expect(s.phase).toBe("result");
    expect(s.cells[4]).toBe("X");
    s = reduce(s, { type: "NEXT" });
    expect(s.turn).toBe("B");
  });

  it("advances after a timeout in a three-player game without offering the same question to another player", () => {
    let s = createGame("mix", { A: "A", B: "B", C: "C" }, false, { players: 3 });
    s = reduce(s, { type: "PICK", seat: "A", index: 0 }, 1000);
    s = reduce(s, { type: "TIMEOUT" }, s.deadline + 1);
    expect(s.phase).toBe("result");
    expect(s.cells[0]).toBe("X");
    s = reduce(s, { type: "NEXT" });
    expect(s.phase).toBe("pick");
    expect(s.turn).toBe("B");
  });
  it("has category-specific questions for both difficulties in every added category", () => {
    for (const category of ["hudba", "historie", "veda", "literatura", "jidlo", "burza"] as const) {
      expect(poolFor(category, "easy").length).toBeGreaterThan(0);
      expect(poolFor(category, "hard").length).toBeGreaterThan(0);
    }
    let s = createGame("hudba", { A: "A", B: "B" }, false, { players: 2, difficulty: "hard" });
    s = reduce(s, { type: "PICK", seat: "A", index: 0 });
    expect(s.phase).toBe("question");
    expect(s.question?.diff).toBe("hard");
  });

  it("does not repeat questions during a full 55-cell three-player game when a hard category pool runs out", () => {
    let s = createGame("historie", { A: "A", B: "B", C: "C" }, false, {
      players: 3,
      difficulty: "hard",
    });
    const asked: string[] = [];

    for (let i = 0; i < 55; i++) {
      s = reduce(s, { type: "PICK", seat: s.turn, index: i });
      expect(s.phase).toBe("question");
      expect(s.question).not.toBeNull();
      const prompt = s.question!.q
        .normalize("NFD")
        .replace(/[\\u0300-\\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      asked.push(prompt);

      // Only the player whose turn it is answers in three-player games.
      // A miss closes the cell as black, then NEXT passes the turn.
      while (s.phase === "question") {
        s = reduce(s, { type: "ANSWER", seat: s.answering, text: "__definitely_wrong__" });
      }
      expect(s.phase).toBe("result");
      s = reduce(s, { type: "NEXT" });
    }

    expect(new Set(asked).size).toBe(55);
  });


  it("has at least 55 unique hard burza questions for a full three-player game", () => {
    const pool = poolFor("burza", "hard");
    expect(pool.length).toBeGreaterThanOrEqual(55);
    expect(new Set(pool.map((q) => q.q)).size).toBe(pool.length);

    let s = createGame("burza", { A: "A", B: "B", C: "C" }, false, {
      players: 3,
      difficulty: "hard",
    });
    const asked = new Set<string>();
    for (let i = 0; i < 55; i++) {
      s = reduce(s, { type: "PICK", seat: s.turn, index: i });
      expect(s.phase).toBe("question");
      expect(s.question).not.toBeNull();
      const prompt = s.question!.q
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      expect(asked.has(prompt)).toBe(false);
      asked.add(prompt);
      while (s.phase === "question") {
        s = reduce(s, { type: "ANSWER", seat: s.answering, text: "__definitely_wrong__" });
      }
      expect(s.phase).toBe("result");
      s = reduce(s, { type: "NEXT" });
    }
    expect(asked.size).toBe(55);
  });

  it("keeps the player count and difficulty after a rematch", () => {
    const s = createGame("mix", { A: "A", B: "B", C: "C" }, false, { players: 3, difficulty: "hard" });
    const next = reduce({ ...s, phase: "over", winner: "B" }, { type: "RESET" });
    expect(next.players).toBe(3);
    expect(next.cells).toHaveLength(55);
    expect(next.difficulty).toBe("hard");
    expect(next.turn).toBe("C");
  });
});
