import * as path from "path";
import * as vscode from "vscode";

export class WorkspaceService {
  public detectWorkspaceFolder(filePath: string): vscode.WorkspaceFolder | undefined {
    return vscode.workspace.workspaceFolders?.find((folder) => {
      const folderPath = folder.uri.fsPath;
      const relative = path.relative(folderPath, filePath);
      return !!relative && !relative.startsWith("..") && !path.isAbsolute(relative);
    });
  }

  public getTargetWorkspacePath(filePath: string, explicitWorkspace?: string): string {
    return explicitWorkspace ?? path.dirname(filePath);
  }

  public async openWorkspace(targetWorkspacePath: string, forceNewWindow: boolean): Promise<void> {
    await vscode.commands.executeCommand("vscode.openFolder", vscode.Uri.file(targetWorkspacePath), {
      forceNewWindow
    });
  }
}
