# Brana for n8n

Brana is a company knowledge base. The Brana action node uses Studio's versioned REST API.

## Credentials

Create a workspace-bound API key in Brana Studio. In n8n, create a **Brana API** credential and paste the key into **Bearer Token**. Use one credential per workspace.

## Operations

- **Get Identity** returns the workspace and role bound to the credential.
- **Search Knowledge** searches that workspace. Use **Options** to set a query, folder, category, or result limit.
- **Read File** reads a file by path. Use **Options** to request a specific content block or line range.
- **Describe Spreadsheet** lists tables and columns in a processed spreadsheet. Use those names with **Run SQL Query**, which accepts a read-only `SELECT`.
- **Describe JSON** shows the shape of an uploaded JSON file. Use that structure to write an expression for **Run JSONata Query**. JSON Lines files (`.jsonl`, `.ndjson`) are queried as a list of records.

The node returns the Studio JSON response for each input item. Further operations will be added as their REST endpoints become available.

## Errors

When Brana rejects a request, the node stops with Brana's reason, for example `Expected "]" before end of expression`. The error details show the HTTP status and a Brana error code:

| Code | Status | Meaning |
| --- | --- | --- |
| `FILE_NOT_FOUND` | 404 | No file at that path in the workspace. |
| `TOO_LARGE` | 413 | The file is too large to query. |
| `NOT_QUERYABLE` | 422 | The file cannot be queried this way, for example a document passed to **Describe Spreadsheet**. |
| `INVALID_SQL`, `FORBIDDEN_SQL`, `QUERY_FAILED` | 422 | The SQL is invalid, is not a read-only `SELECT`, or failed to run. |
| `INVALID_EXPRESSION`, `EXPRESSION_FAILED` | 422 | The JSONata expression is invalid, failed, or ran past its time limit. |

With **On Error** set to **Continue**, the node outputs `{ "error", "code", "statusCode" }` for that item and carries on, so a workflow can branch on `code`.

## Example workflow

Import [workspace-quickstart.json](examples/workspace-quickstart.json) into n8n. The workflow gets the workspace identity, searches its knowledge, and reads the first matching file.

1. Select your **Brana API** credential in each Brana node.
2. Set the search query to a term used in your workspace.
3. Run the workflow manually and inspect the output. If search finds no files, the workflow ends after **Search Found a File**. Try another query to continue to **Brana Read**.

- [Brana](https://brana.one)
- [n8n community node documentation](https://docs.n8n.io/connect/create-nodes/overview)
