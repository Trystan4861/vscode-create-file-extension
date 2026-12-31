# Create & Open File URI

VS Code extension that creates, opens, and positions local files through custom `vscode://` URIs.

## URI format

```text
vscode://trystan4861.create-file/open?path=C:/project/file.txt
```

### Supported query parameters

- `path` (required): absolute local file path.
- `line` (optional): 1-based line number.
- `column` (optional): 1-based column number.
- `content` (optional): initial content.
- `encoding` (optional): `utf8` or `base64`.
- `overwrite` (optional): overwrite the file if it already exists.
- `append` (optional): append content to the end of the file.
- `workspace` (optional): folder to open as workspace.
- `reveal` (optional): `center`, `top`, or `default`.
- `readonly` (optional): open editor in preview mode.
- `__relayed` (internal): used by the extension when it reopens the same URI in a new window.

When `path` ends in `:<line>` and the path before the suffix is an existing file,
the suffix is treated as the 1-based line number instead of part of the filename.
If that file does not exist, the path is left unchanged.

## Examples

Create and open a file:

```text
vscode://trystan4861.create-file/open?path=C%3A%2Fproject%2Ftest.php
```

Create a file with content:

```text
vscode://trystan4861.create-file/open?path=C%3A%2Fproject%2Ftest.php&content=Hello%20World
```

Open at a specific line and column:

```text
vscode://trystan4861.create-file/open?path=C%3A%2Fproject%2Ftest.php&line=120&column=5
```

Overwrite content:

```text
vscode://trystan4861.create-file/open?path=C%3A%2Fproject%2Ftest.php&content=ABC&overwrite=true
```

Append content:

```text
vscode://trystan4861.create-file/open?path=C%3A%2Fproject%2Ftest.php&content=XYZ&append=true
```

## Configuration

Open the VS Code settings for this extension and configure:

- `createFile.defaultEncoding`
- `createFile.defaultReveal`
- `createFile.overwriteExisting`
- `createFile.openWorkspace`
- `createFile.templateText`

### Template text

`createFile.templateText` lets you define the initial content for newly created files when the URI does not provide `content`.

You can include multiline text directly in `settings.json`, for example:

```jsonc
{
  "createFile.templateText": "Line 1\nLine 2\nLine 3\n"
}
```

When using the command palette, you can type escaped sequences like `\n`, `\t`, `\\` and `\"`. The command converts them into real characters before saving the template text.

### Command palette

Use the command palette to set the template text quickly:

```text
Create & Open File URI: Set Template Text
```

This command opens an input box, lets you paste or edit the template text, and stores it in `createFile.templateText`.

## Notes

- Only local files are supported.
- If the target file is outside the current workspace, the extension opens a new VS Code window to avoid interfering with the existing workspace.
