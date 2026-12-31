import * as path from "path";
import * as vscode from "vscode";
import { CreateFileRequest } from "../core/types";
import { RequestParser } from "../core/RequestParser";
import { Validator } from "../core/Validator";
import { EditorService } from "../services/EditorService";
import { FileService } from "../services/FileService";
import { WorkspaceService } from "../services/WorkspaceService";

export class CreateFileUriHandler implements vscode.UriHandler {
  private readonly parser = new RequestParser();
  private readonly validator = new Validator();
  private readonly fileService = new FileService();
  private readonly workspaceService = new WorkspaceService();
  private readonly editorService = new EditorService();

  public constructor(private readonly context: vscode.ExtensionContext) {}

  public async handleUri(uri: vscode.Uri): Promise<void> {
    try {
      const settings = vscode.workspace.getConfiguration("createFile");
      const request = this.parser.parse(uri, {
        encoding: settings.get("defaultEncoding", "utf8"),
        reveal: settings.get("defaultReveal", "center")
      });

      this.validator.validate(request);

      if (request.action !== "open") {
        throw new Error(`Unsupported action '${request.action}'.`);
      }

      await this.resolveTrailingLine(request);

      const fileUri = vscode.Uri.file(path.normalize(request.path));
      const shouldRelay = this.shouldRelayWorkspace(fileUri, request);
      if (shouldRelay) {
        await this.openWorkspaceInNewWindowAndRelay(fileUri, request, uri);
        return;
      }

      await this.fileService.ensureDirectoryExists(fileUri.fsPath);

      const fileExists = await this.fileService.exists(fileUri);
      const contentToWrite = await this.resolveContentForNewFile(request, fileExists);

      if (!fileExists) {
        if (contentToWrite !== undefined) {
          await this.fileService.writeFile(fileUri, contentToWrite);
        } else {
          await this.fileService.createFile(fileUri);
        }
      } else if (contentToWrite !== undefined) {
        if (request.overwrite || settings.get("overwriteExisting", false)) {
          await this.fileService.writeFile(fileUri, contentToWrite);
        } else if (request.append) {
          await this.fileService.appendFile(fileUri, contentToWrite);
        }
      }

      const editor = await this.editorService.openDocument(fileUri, request.readonly);
      this.editorService.moveCursor(editor, request.line, request.column, request.reveal);
    } catch (error) {
      vscode.window.showErrorMessage(`Unable to open file: ${String(error)}`);
    }
  }

  private shouldRelayWorkspace(fileUri: vscode.Uri, request: CreateFileRequest): boolean {
    const workspaceFolders = vscode.workspace.workspaceFolders ?? [];
    const matchingFolder = this.workspaceService.detectWorkspaceFolder(fileUri.fsPath);
    return !matchingFolder && !request.relay && workspaceFolders.length > 0;
  }

  private async openWorkspaceInNewWindowAndRelay(
    fileUri: vscode.Uri,
    request: CreateFileRequest,
    uri: vscode.Uri
  ): Promise<void> {
    const targetWorkspacePath = this.workspaceService.getTargetWorkspacePath(
      fileUri.fsPath,
      request.workspace
    );

    await this.workspaceService.openWorkspace(targetWorkspacePath, true);

    const relayed = new URL(uri.toString());
    relayed.searchParams.set("__relayed", "1");
    await vscode.env.openExternal(vscode.Uri.parse(relayed.toString()));
  }

  private async resolveTrailingLine(request: CreateFileRequest): Promise<void> {
    const match = /:(\d+)$/.exec(request.path);
    if (!match) {
      return;
    }

    const line = Number(match[1]);
    const candidatePath = request.path.slice(0, -match[0].length);
    if (!Number.isSafeInteger(line) || line < 1 || !path.isAbsolute(candidatePath)) {
      return;
    }

    const candidateUri = vscode.Uri.file(path.normalize(candidatePath));
    if (await this.fileService.isFile(candidateUri)) {
      request.path = candidateUri.fsPath;
      request.line = line;
    }
  }

  private async resolveContentForNewFile(
    request: CreateFileRequest,
    fileExists: boolean
  ): Promise<Uint8Array | undefined> {
    if (fileExists) {
      if (request.content === undefined) {
        return undefined;
      }
      return this.encodeContent(request);
    }

    if (request.content !== undefined) {
      return this.encodeContent(request);
    }

    const settings = vscode.workspace.getConfiguration("createFile");
    const templateText = settings.get<string>("templateText", "");
    if (templateText) {
      return new TextEncoder().encode(templateText);
    }

    return undefined;
  }

  private encodeContent(request: CreateFileRequest): Uint8Array {
    const content = request.content ?? "";
    if (request.encoding === "base64") {
      const binary = globalThis.atob(content);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }

    return new TextEncoder().encode(content);
  }
}
