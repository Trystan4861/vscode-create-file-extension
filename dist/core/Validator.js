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
exports.Validator = void 0;
const path = __importStar(require("path"));
class Validator {
    validate(request) {
        if (!request.path) {
            throw new Error("Missing 'path' parameter.");
        }
        if (!path.isAbsolute(request.path)) {
            throw new Error("The 'path' parameter must be absolute.");
        }
        if (!Number.isInteger(request.line) || request.line < 1) {
            throw new Error("The 'line' parameter must be a positive integer.");
        }
        if (!Number.isInteger(request.column) || request.column < 1) {
            throw new Error("The 'column' parameter must be a positive integer.");
        }
        if (request.overwrite && request.append) {
            throw new Error("The 'overwrite' and 'append' parameters cannot be used together.");
        }
    }
}
exports.Validator = Validator;
//# sourceMappingURL=Validator.js.map