import type { ReactNode } from "react";

export function renderRichText(text: string): ReactNode[] {
  return text.split("\n").map((line, lineIndex) => (
    <span key={lineIndex}>
      {lineIndex > 0 && <br />}
      {line.split("**").map((part, partIndex) =>
        partIndex % 2 === 1
          ? <strong key={partIndex}>{part}</strong>
          : part,
      )}
    </span>
  ));
}
