import * as vscode from "vscode";
import { CreateFileUriHandler } from "./handler/CreateFileUriHandler";

function unescapeTemplateText(value: string): string {
  return value
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\\\/g, "\\")
    .replace(/\\"/g, '"');
}

async function setTemplateText(): Promise<void> {
  const config = vscode.workspace.getConfiguration("createFile");
  const currentValue = config.get<string>("templateText", "");

  const nextValue = await vscode.window.showInputBox({
    title: "Set Create & Open File URI template text",
    prompt: "Enter the template text to use for new files. Use \\n for new lines.",
    value: currentValue,
    ignoreFocusOut: true,
    valueSelection: [0, currentValue.length]
  });

  if (nextValue === undefined) {
    return;
  }

  await config.update("templateText", unescapeTemplateText(nextValue), vscode.ConfigurationTarget.Global);
  vscode.window.showInformationMessage("Template text updated.");
}

export function activate(context: vscode.ExtensionContext): void {
  const handler = new CreateFileUriHandler(context);
  context.subscriptions.push(vscode.window.registerUriHandler(handler));
  context.subscriptions.push(vscode.commands.registerCommand("createFile.setTemplateText", setTemplateText));
}

export function deactivate(): void {
  // Nothing to dispose explicitly.
}
