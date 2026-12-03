# Brana for n8n

Brana is a company knowledge base. The Brana action node uses Studio's versioned REST API.

## Credentials

Create a workspace-bound API key in Brana Studio. In n8n, create a **Brana API** credential and paste the key into **Bearer Token**. Use one credential per workspace.

## Operations

- **Get Identity** returns the workspace and role bound to the credential.
- **Search Knowledge** searches that workspace. Use **Options** to set a query, folder, category, or result limit.
- **Read File** reads a file by path. Use **Options** to request a specific content block or line range.

The node returns the Studio JSON response for each input item. Further operations will be added as their REST endpoints become available.

- [Brana](https://brana.one)
- [n8n community node documentation](https://docs.n8n.io/connect/create-nodes/overview)
