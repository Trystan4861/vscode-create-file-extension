import * as vscode from "vscode";
import { RevealKind } from "../core/types";

export class EditorService {
  public async openDocument(fileUri: vscode.Uri, readonly: boolean): Promise<vscode.TextEditor> {
    const document = await vscode.workspace.openTextDocument(fileUri);
    return vscode.window.showTextDocument(document, { preview: readonly });
  }

  public moveCursor(
    editor: vscode.TextEditor,
    line: number,
    column: number,
    reveal: RevealKind
  ): void {
    const position = new vscode.Position(Math.max(0, line - 1), Math.max(0, column - 1));
    editor.selection = new vscode.Selection(position, position);

    const revealType =
      reveal === "top"
        ? vscode.TextEditorRevealType.AtTop
        : reveal === "default"
          ? vscode.TextEditorRevealType.Default
          : vscode.TextEditorRevealType.InCenter;

    editor.revealRange(new vscode.Range(position, position), revealType);
  }
}
