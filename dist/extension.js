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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const CreateFileUriHandler_1 = require("./handler/CreateFileUriHandler");
function unescapeTemplateText(value) {
    return value
        .replace(/\\r\\n/g, "\n")
        .replace(/\\n/g, "\n")
        .replace(/\\t/g, "\t")
        .replace(/\\\\/g, "\\")
        .replace(/\\"/g, '"');
}
async function setTemplateText() {
    const config = vscode.workspace.getConfiguration("createFile");
    const currentValue = config.get("templateText", "");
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
function activate(context) {
    const handler = new CreateFileUriHandler_1.CreateFileUriHandler(context);
    context.subscriptions.push(vscode.window.registerUriHandler(handler));
    context.subscriptions.push(vscode.commands.registerCommand("createFile.setTemplateText", setTemplateText));
}
function deactivate() {
    // Nothing to dispose explicitly.
}
//# sourceMappingURL=extension.js.map