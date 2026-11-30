// Combine reviewed legacy questions with expanded, genre-specific question sets.
import base from "./bank.json";
import expanded from "./expanded-bank.json";
import classics1 from "./expansion-classics-1.json";
import classics2 from "./expansion-classics-2.json";
import type { BaseCategory, QDiff } from "./questions";

type BankItem = { c: BaseCategory; d: QDiff; q: string; a: string[] };
export const BANK = [...base, ...expanded, ...classics1, ...classics2] as unknown as BankItem[];
