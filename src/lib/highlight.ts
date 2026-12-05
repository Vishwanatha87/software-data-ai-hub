export type TokenKind = "plain" | "kw" | "str" | "num" | "key" | "cmt";

export interface HighlightSegment {
  kind: TokenKind;
  text: string;
}

/**
 * Single-pass tokenizer for lightweight, XSS-safe syntax highlighting in React JSX.
 */
export function tokenizeCode(rawCode: string, lang: string): HighlightSegment[] {
  const tokenPattern =
    lang === "json"
      ? /("(?:\\.|[^"\\])*")(\s*:)|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|\b(-?\d+(?:\.\d+)?)\b/g
      : /(#[^\n]*|\/\/[^\n]*|--[^\n]*)|("""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(from|import|export|def|class|interface|type|extends|implements|readonly|private|public|new|this|self|return|if|else|elif|for|while|in|not|and|or|raise|throw|try|except|finally|yield|lambda|pass|with|as|assert|await|async|const|let|function|CREATE|TABLE|INDEX|CONCURRENTLY|USING|HASH|INCLUDE|INSERT|INTO|VALUES|ON|CONFLICT|DO|NOTHING|UPDATE|SET|BEGIN|COMMIT|PRIMARY|KEY|UNIQUE|PARTITION|BY|RANGE|EXPLAIN|ANALYZE|SELECT|FROM|WHERE|AND|OR|ORDER|LIMIT|RETURNING|AS|FOR|SKIP|LOCKED|true|false|null|None|True|False)\b|\b(\d+(?:\.\d+)?)\b/g;

  const segments: HighlightSegment[] = [];
  let lastIndex = 0;

  for (const match of rawCode.matchAll(tokenPattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      segments.push({ kind: "plain", text: rawCode.slice(lastIndex, idx) });
    }

    if (lang === "json") {
      const [, jsonKey, colonSuffix, jsonStr, jsonBool, jsonNum] = match;
      if (jsonKey) {
        segments.push({ kind: "key", text: jsonKey });
        segments.push({ kind: "plain", text: colonSuffix || ":" });
      } else if (jsonStr) {
        segments.push({ kind: "str", text: jsonStr });
      } else if (jsonBool) {
        segments.push({ kind: "kw", text: jsonBool });
      } else if (jsonNum) {
        segments.push({ kind: "num", text: jsonNum });
      }
    } else {
      const [, comment, str, kw, num] = match;
      if (comment) {
        segments.push({ kind: "cmt", text: comment });
      } else if (str) {
        segments.push({ kind: "str", text: str });
      } else if (kw) {
        segments.push({ kind: "kw", text: kw });
      } else if (num) {
        segments.push({ kind: "num", text: num });
      }
    }

    lastIndex = idx + match[0].length;
  }

  if (lastIndex < rawCode.length) {
    segments.push({ kind: "plain", text: rawCode.slice(lastIndex) });
  }

  return segments;
}
