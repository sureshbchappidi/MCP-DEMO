import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const mcpUrl = process.env.MCP_URL ?? "http://localhost:3002/mcp";
const client = new Client({
    name: "todo-mcp-client",
    version: "1.0.0"
}, {
    capabilities: {}
});
async function main() {
    const transport = new StreamableHTTPClientTransport(new URL(mcpUrl));
    await client.connect(transport);
    const tools = await client.listTools();
    console.log("Available tools:");
    console.log(tools.tools.map((t) => `- ${t.name}: ${t.description ?? ""}`).join("\n"));
    const createResult = await client.callTool({
        name: "create_todo",
        arguments: { title: "Created from MCP client" }
    });
    console.log("\ncreate_todo result:");
    console.log(JSON.stringify(createResult.content, null, 2));
    const listResult = await client.callTool({
        name: "list_todos",
        arguments: {}
    });
    console.log("\nlist_todos result:");
    console.log(JSON.stringify(listResult.content, null, 2));
    await client.close();
}
main().catch((error) => {
    console.error("Client failed:", error);
    process.exit(1);
});
