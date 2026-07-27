# MCP Demo (TypeScript)

This workspace contains three separate parts:

1. `api-server`: A simple HTTP API server.
2. `mcp-server`: An MCP server that wraps the API server as MCP tools.
3. `mcp-client`: A small client that connects to the MCP server and calls its tools.

## Prerequisites

- Node.js 20+
- npm 10+

## Install

```bash
npm install
```

## Run in 3 terminals

Terminal 1 (API):

```bash
npm run dev:api
```

Terminal 2 (MCP server):

```bash
npm run dev:mcp
```

Terminal 3 (Client):

```bash
npm run dev:client
```

The client will call MCP tools that in turn call the API server.
