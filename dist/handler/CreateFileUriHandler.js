"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateFileUriHandler = void 0;
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
const RequestParser_1 = require("../core/RequestParser");
const Validator_1 = require("../core/Validator");
const EditorService_1 = require("../services/EditorService");
const FileService_1 = require("../services/FileService");
const WorkspaceService_1 = require("../services/WorkspaceService");
class CreateFileUriHandler {
    context;
    parser = new RequestParser_1.RequestParser();
    validator = new Validator_1.Validator();
    fileService = new FileService_1.FileService();
    workspaceService = new WorkspaceService_1.WorkspaceService();
    editorService = new EditorService_1.EditorService();
    constructor(context) {
        this.context = context;
    }
    async handleUri(uri) {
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
                }
                else {
                    await this.fileService.createFile(fileUri);
                }
            }
            else if (contentToWrite !== undefined) {
                if (request.overwrite || settings.get("overwriteExisting", false)) {
                    await this.fileService.writeFile(fileUri, contentToWrite);
                }
                else if (request.append) {
                    await this.fileService.appendFile(fileUri, contentToWrite);
                }
            }
            const editor = await this.editorService.openDocument(fileUri, request.readonly);
            this.editorService.moveCursor(editor, request.line, request.column, request.reveal);
        }
        catch (error) {
            vscode.window.showErrorMessage(`Unable to open file: ${String(error)}`);
        }
    }
    shouldRelayWorkspace(fileUri, request) {
        const workspaceFolders = vscode.workspace.workspaceFolders ?? [];
        const matchingFolder = this.workspaceService.detectWorkspaceFolder(fileUri.fsPath);
        return !matchingFolder && !request.relay && workspaceFolders.length > 0;
    }
    async openWorkspaceInNewWindowAndRelay(fileUri, request, uri) {
        const targetWorkspacePath = this.workspaceService.getTargetWorkspacePath(fileUri.fsPath, request.workspace);
        await this.workspaceService.openWorkspace(targetWorkspacePath, true);
        const relayed = new URL(uri.toString());
        relayed.searchParams.set("__relayed", "1");
        await vscode.env.openExternal(vscode.Uri.parse(relayed.toString()));
    }
    async resolveTrailingLine(request) {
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
    async resolveContentForNewFile(request, fileExists) {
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
        const templateText = settings.get("templateText", "");
        if (templateText) {
            return new TextEncoder().encode(templateText);
        }
        return undefined;
    }
    encodeContent(request) {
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
exports.CreateFileUriHandler = CreateFileUriHandler;
//# sourceMappingURL=CreateFileUriHandler.js.map