// Helper to call the Minecraft server API and return the plain response data.
export async function callMinecraftApi(
  baseUrl: string,
  endpoint: string,
  options: RequestInit = {}
) {
  const response = await fetch(`${baseUrl}${endpoint}`, options);
  return await response.text();
}
