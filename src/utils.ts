import {
  CallToolResult,
  ReadResourceResult,
} from "@modelcontextprotocol/sdk/types.js";

export function formatTextTool(data: string): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: data,
      },
    ],
  };
}

export function formatTextResource(
  text: string,
  uri: string
): ReadResourceResult {
  return {
    contents: [
      {
        uri,
        text,
        mimeType: "text/plain",
      },
    ],
  };
}
