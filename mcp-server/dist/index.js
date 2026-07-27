import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
const apiBaseUrl = process.env.API_BASE_URL ?? "http://localhost:3001";
const mcpPort = Number(process.env.MCP_PORT ?? 3002);
const mcpServer = new McpServer({
    name: "todo-mcp-server",
    version: "1.0.0"
});
async function getTodos() {
    const response = await fetch(`${apiBaseUrl}/todos`);
    if (!response.ok) {
        throw new Error(`GET /todos failed: ${response.status}`);
    }
    return response.json();
}
async function addTodo(title) {
    const response = await fetch(`${apiBaseUrl}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
    });
    if (!response.ok) {
        throw new Error(`POST /todos failed: ${response.status}`);
    }
    return response.json();
}
mcpServer.tool("list_todos", "Get the current todo list from the API server", {}, async () => {
    const todos = await getTodos();
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(todos, null, 2)
            }
        ]
    };
});
mcpServer.tool("create_todo", "Create a todo item in the API server", { title: z.string().min(1) }, async ({ title }) => {
    const created = await addTodo(title);
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(created, null, 2)
            }
        ]
    };
});
const app = express();
app.use(express.json());
const transports = new Map();
app.post("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"] ?? randomUUID();
    let transport = transports.get(sessionId);
    if (!transport) {
        transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => sessionId,
            onsessioninitialized: (id) => {
                transports.set(id, transport);
            }
        });
        transport.onclose = () => {
            transports.delete(sessionId);
        };
        await mcpServer.connect(transport);
    }
    await transport.handleRequest(req, res, req.body);
});
app.get("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"];
    if (!sessionId) {
        res.status(400).json({ error: "Missing mcp-session-id header" });
        return;
    }
    const transport = transports.get(sessionId);
    if (!transport) {
        res.status(404).json({ error: "Unknown MCP session" });
        return;
    }
    await transport.handleRequest(req, res);
});
app.delete("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"];
    if (!sessionId) {
        res.status(400).json({ error: "Missing mcp-session-id header" });
        return;
    }
    const transport = transports.get(sessionId);
    if (!transport) {
        res.status(404).json({ error: "Unknown MCP session" });
        return;
    }
    await transport.handleRequest(req, res);
});
app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "mcp-server" });
});
app.listen(mcpPort, () => {
    console.log(`MCP server running on http://localhost:${mcpPort}/mcp`);
    console.log(`Using API base URL: ${apiBaseUrl}`);
});
