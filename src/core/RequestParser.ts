import { CreateFileRequest, EncodingKind, RevealKind } from "./types";

function toBoolean(value: string | null): boolean {
  return value === "true" || value === "1";
}

function normalizeEncoding(value: string | null, fallback: EncodingKind): EncodingKind {
  if (value === "utf8" || value === "base64") {
    return value;
  }
  return fallback;
}

function normalizeReveal(value: string | null, fallback: RevealKind): RevealKind {
  if (value === "center" || value === "top" || value === "default") {
    return value;
  }
  return fallback;
}

function normalizeNumber(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

export class RequestParser {
  public parse(
    uri: { path: string; query: string },
    defaults: { encoding: EncodingKind; reveal: RevealKind }
  ): CreateFileRequest {
    const params = new URLSearchParams(uri.query);

    return {
      action: uri.path.replace(/^\/+/, "") || "open",
      path: params.get("path") ?? "",
      line: normalizeNumber(params.get("line"), 1),
      column: normalizeNumber(params.get("column"), 1),
      content: params.get("content") ?? undefined,
      encoding: normalizeEncoding(params.get("encoding"), defaults.encoding),
      overwrite: toBoolean(params.get("overwrite")),
      append: toBoolean(params.get("append")),
      workspace: params.get("workspace") ?? undefined,
      reveal: normalizeReveal(params.get("reveal"), defaults.reveal),
      readonly: toBoolean(params.get("readonly")),
      relay: toBoolean(params.get("__relayed"))
    };
  }
}
