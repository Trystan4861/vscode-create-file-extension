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
exports.FileService = void 0;
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
class FileService {
    async ensureDirectoryExists(filePath) {
        const directory = path.dirname(filePath);
        await vscode.workspace.fs.createDirectory(vscode.Uri.file(directory));
    }
    async exists(fileUri) {
        try {
            await vscode.workspace.fs.stat(fileUri);
            return true;
        }
        catch {
            return false;
        }
    }
    async isFile(fileUri) {
        try {
            const stat = await vscode.workspace.fs.stat(fileUri);
            return (stat.type & vscode.FileType.File) !== 0;
        }
        catch {
            return false;
        }
    }
    async createFile(fileUri) {
        await vscode.workspace.fs.writeFile(fileUri, new Uint8Array());
    }
    async writeFile(fileUri, content) {
        await vscode.workspace.fs.writeFile(fileUri, content);
    }
    async appendFile(fileUri, content) {
        const current = await vscode.workspace.fs.readFile(fileUri);
        const merged = new Uint8Array(current.length + content.length);
        merged.set(current, 0);
        merged.set(content, current.length);
        await vscode.workspace.fs.writeFile(fileUri, merged);
    }
    async readFile(fileUri) {
        return vscode.workspace.fs.readFile(fileUri);
    }
}
exports.FileService = FileService;
//# sourceMappingURL=FileService.js.map