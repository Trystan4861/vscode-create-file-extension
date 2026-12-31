import * as path from "path";
import * as vscode from "vscode";

export class FileService {
  public async ensureDirectoryExists(filePath: string): Promise<void> {
    const directory = path.dirname(filePath);
    await vscode.workspace.fs.createDirectory(vscode.Uri.file(directory));
  }

  public async exists(fileUri: vscode.Uri): Promise<boolean> {
    try {
      await vscode.workspace.fs.stat(fileUri);
      return true;
    } catch {
      return false;
    }
  }

  public async isFile(fileUri: vscode.Uri): Promise<boolean> {
    try {
      const stat = await vscode.workspace.fs.stat(fileUri);
      return (stat.type & vscode.FileType.File) !== 0;
    } catch {
      return false;
    }
  }

  public async createFile(fileUri: vscode.Uri): Promise<void> {
    await vscode.workspace.fs.writeFile(fileUri, new Uint8Array());
  }

  public async writeFile(fileUri: vscode.Uri, content: Uint8Array): Promise<void> {
    await vscode.workspace.fs.writeFile(fileUri, content);
  }

  public async appendFile(fileUri: vscode.Uri, content: Uint8Array): Promise<void> {
    const current = await vscode.workspace.fs.readFile(fileUri);
    const merged = new Uint8Array(current.length + content.length);
    merged.set(current, 0);
    merged.set(content, current.length);
    await vscode.workspace.fs.writeFile(fileUri, merged);
  }

  public async readFile(fileUri: vscode.Uri): Promise<Uint8Array> {
    return vscode.workspace.fs.readFile(fileUri);
  }
}
