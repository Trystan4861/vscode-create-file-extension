export type EncodingKind = "utf8" | "base64";
export type RevealKind = "center" | "top" | "default";

export interface CreateFileRequest {
  action: string;
  path: string;
  line: number;
  column: number;
  content?: string;
  encoding: EncodingKind;
  overwrite: boolean;
  append: boolean;
  workspace?: string;
  reveal: RevealKind;
  readonly: boolean;
  relay: boolean;
}

export interface ExtensionSettings {
  defaultEncoding: EncodingKind;
  defaultReveal: RevealKind;
  overwriteExisting: boolean;
  openWorkspace: boolean;
  templateFile: string | null;
}
