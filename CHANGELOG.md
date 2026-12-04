# Changelog

## 0.2.0

- Add **Describe Spreadsheet** and **Run SQL Query** for processed spreadsheets (`.csv`, `.xls`, `.xlsx`).
- Add **Describe JSON** and **Run JSONata Query** for uploaded JSON files. JSON Lines files (`.jsonl`, `.ndjson`) are queried as a list of records.
- When Brana rejects a request, the node now reports Brana's reason, the HTTP status, and a Brana error code (for example `INVALID_EXPRESSION` or `FILE_NOT_FOUND`) instead of a generic message. With **On Error** set to **Continue**, the item outputs `{ error, code, statusCode }`.

## 0.1.1

- Declare the versioned Brana icon for n8n verification.

## 0.1.0

- First release: **Get Identity**, **Search Knowledge** and **Read File** over Studio's REST API.
