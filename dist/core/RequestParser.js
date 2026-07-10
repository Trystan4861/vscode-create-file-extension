"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestParser = void 0;
function toBoolean(value) {
    return value === "true" || value === "1";
}
function normalizeEncoding(value, fallback) {
    if (value === "utf8" || value === "base64") {
        return value;
    }
    return fallback;
}
function normalizeReveal(value, fallback) {
    if (value === "center" || value === "top" || value === "default") {
        return value;
    }
    return fallback;
}
function normalizeNumber(value, fallback) {
    const parsed = Number.parseInt(value ?? "", 10);
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}
class RequestParser {
    parse(uri, defaults) {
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
exports.RequestParser = RequestParser;
//# sourceMappingURL=RequestParser.js.map