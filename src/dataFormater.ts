import { parse, isValid, format } from "date-fns";
import type { YearOrDateValue } from "./types";

const YEAR_RE = /^\d{4}$/;
const DMY_RE = /^\d{1,2}\/\d{1,2}\/\d{4}$/;

export class YearOrDateInput {
  private input: HTMLInputElement;
  private feedback: HTMLElement;
  value: YearOrDateValue | null;

  constructor(input: HTMLInputElement, feedback: HTMLElement) {
    this.input = input;
    this.feedback = feedback;
    this.attachEvents();
    const value = this.validateAndFormat(this.input.value);
    this.value = value
  }

  private attachEvents() {
    this.input.addEventListener("input", this.onInput);
    this.input.addEventListener("blur", this.onBlur);
    this.input.addEventListener("keydown", this.handleEnter);
  }

  private onInput = () => {
    // Allow only digits and slash
    this.input.value = this.input.value.replace(/[^0-9/]/g, "");
  };

  private onBlur = () => {
    const value = this.validateAndFormat(this.input.value);
    this.value = value
    this.showResult(value, this.input.value);
  };
  private handleEnter = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault(); // prevent form submission (if inside form)
      console.log("Enter pressed:", (event.target as HTMLInputElement).value);
      const value = this.validateAndFormat(this.input.value);
      this.value = value
      this.showResult(value, this.input.value);
    }
  }

  private validateAndFormat(str: string): YearOrDateValue {
    const trimmed = str.trim();
    if (trimmed === "") return null;

    if (YEAR_RE.test(trimmed)) {
      return { type: "year", iso: trimmed, date: null };
    }

    if (DMY_RE.test(trimmed)) {
      const parsed = parse(trimmed, "dd/MM/yyyy", new Date());
      if (isValid(parsed)) {
        return {
          type: "date",
          iso: format(parsed, "yyyy-MM-dd"),
          date: parsed,
        };
      }
    }

    return null;
  }

  private showResult(value: YearOrDateValue, raw: string) {
    if (value) {
      this.input.classList.remove("error");
      if (value.type === "year") {
        this.feedback.textContent = `✅ Valid year: ${value.iso}`;
      } else {
        this.feedback.textContent = `✅ Valid date: ${value.iso}`;
        this.input.value = format(value.date, "dd/MM/yyyy"); // normalize
      }
      this.feedback.className = "hint";
    } else {
      if (raw.trim() === "") {
        this.feedback.textContent = "Accepts YYYY or DD/MM/YYYY.";
        this.input.classList.remove("error");
        this.feedback.className = "hint";
      } else {
        this.input.classList.add("error");
        this.feedback.textContent =
          "❌ Invalid format — use YYYY (e.g. 1993) or DD/MM/YYYY (e.g. 01/02/1993).";
        this.feedback.className = "error-text";
      }
    }
  }

}
