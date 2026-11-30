// Generated question bank (easy + hard, CZ + SK answers). Data lives in bank.json to keep typechecking fast.
import raw from "./bank.json";
import type { BaseCategory } from "./questions";

export const BANK = raw as unknown as { c: BaseCategory; d: "easy" | "hard"; q: string; a: string[] }[];
