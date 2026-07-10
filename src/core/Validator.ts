import * as path from "path";
import { CreateFileRequest } from "./types";

export class Validator {
  public validate(request: CreateFileRequest): void {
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
