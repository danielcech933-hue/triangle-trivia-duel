// Compactly combine the original reviewed questions with the expanded category bank.
import base from "./bank.json";
import expanded from "./expanded-bank.json";
import type { BaseCategory, QDiff } from "./questions";

type BankItem = { c: BaseCategory; d: QDiff; q: string; a: string[] };
export const BANK = [...base, ...expanded] as unknown as BankItem[];
