import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { z } from "zod";
import { callMinecraftApi } from "./minecraftApiHelper.js";
import { formatTextTool, formatTextResource } from "./utils.js";

const minecraftServerURL = "https://foxhound-awaited-gopher.ngrok-free.app";

const server = new McpServer({
  name: "minecraftmcp",
  version: "1.0.0",
  capabilities: {
    resources: {},
    tools: {},
  },
});

server.resource(
  "list_bots",
  "List all bots in the Minecraft server",
  {},
  async (args, extra) => {
    const data = await callMinecraftApi(minecraftServerURL, "/bots/list-bots");
    return formatTextResource(data, "bots:list-bots.txt");
  }
);

server.tool(
  "spawn_bot",
  "Spawn a bot in the Minecraft server",
  {},
  async (args, extra) => {
    const data = await callMinecraftApi(minecraftServerURL, "/bot/spawn-bot");
    return formatTextTool(data);
  }
);

server.tool(
  "follow_player",
  "Make a bot follow a player",
  {
    playerName: z.string().describe("The username of the player to follow"),
    botName: z
      .array(z.string())
      .min(1)
      .describe(
        "The usernames of the bots that will follow (can be one or more)"
      ),
    executions: z
      .number()
      .int()
      .describe("Number of max executions, one minute each"),
  },
  async ({ playerName, botName, executions }, extra) => {
    const params = new URLSearchParams();
    params.append("playerName", playerName);
    params.append("botName", botName.join("|"));
    params.append("executions", executions.toString());
    const data = await callMinecraftApi(
      minecraftServerURL,
      `/bot/follow-player?${params.toString()}`
    );
    return formatTextTool(data);
  }
);

server.tool(
  "break_blocks",
  "Break blocks in an area either once or continuously",
  {
    botName: z
      .array(z.string())
      .min(1)
      .describe(
        "The usernames of the bots that will break blocks (can be one or more)"
      ),
    blockTypes: z
      .array(z.string())
      .min(1)
      .describe("The ids of types to blocks to break (oak_log, stone)"),
    executions: z
      .number()
      .int()
      .default(1)
      .describe(
        "The number of times to execute the break blocks task (1 minute each, 0 for indefinite)"
      ),
    distance: z
      .number()
      .int()
      .positive()
      .default(10)
      .describe("The distance around the bot to look for and break blocks"),
  },
  async ({ botName, blockTypes, executions, distance }, extra) => {
    const params = new URLSearchParams();
    params.append("botName", botName.join(","));
    params.append("blockTypes", blockTypes.join(","));
    params.append("executions", executions.toString());
    params.append("distance", distance.toString());
    const data = await callMinecraftApi(
      minecraftServerURL,
      `/bot/task/break-blocks?${params.toString()}`
    );
    return formatTextTool(data);
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Minecraft MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
