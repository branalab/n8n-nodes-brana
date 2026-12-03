# Brana for n8n

Brana is a company knowledge base. The Brana action node uses Studio's versioned REST API.

## Credentials

Create a workspace-bound API key in Brana Studio. In n8n, create a **Brana API** credential and paste the key into **Bearer Token**. Use one credential per workspace.

## Operations

- **Get Identity** returns the workspace and role bound to the credential.
- **Search Knowledge** searches that workspace. Use **Options** to set a query, folder, category, or result limit.
- **Read File** reads a file by path. Use **Options** to request a specific content block or line range.

The node returns the Studio JSON response for each input item. Further operations will be added as their REST endpoints become available.

## Example workflow

Import [workspace-quickstart.json](examples/workspace-quickstart.json) into n8n. The workflow runs **Get Identity**, **Search Knowledge**, and **Read File** in order.

1. Select your **Brana API** credential in each Brana node.
2. Set the search query to a term used in your workspace.
3. Replace `/handbook.md` in **Brana Read** with the full path of a file you can access.
4. Run the workflow manually and inspect the output of each node.

- [Brana](https://brana.one)
- [n8n community node documentation](https://docs.n8n.io/connect/create-nodes/overview)
