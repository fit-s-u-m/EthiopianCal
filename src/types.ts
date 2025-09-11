export type YearOrDateValue =
  | { type: "year"; iso: string; date: null }
  | { type: "date"; iso: string; date: Date }
  | null;

