import { Client } from 'file:///C:/Users/naone/AppData/Roaming/npm/node_modules/fnf-after-effects-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from 'file:///C:/Users/naone/AppData/Roaming/npm/node_modules/fnf-after-effects-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

// Calls the installed MCP server via the official MCP SDK, never AE directly.
const input = JSON.parse(await readFile(process.argv[2], 'utf8'));
const calls = Array.isArray(input) ? input : [input];
const output = path.resolve(process.argv[3] || 'artifacts/ae-mcp-results');
await mkdir(output, { recursive: true });
const transport = new StdioClientTransport({
  command: 'C:/nvm4w/nodejs/node.exe',
  args: ['C:/Users/naone/AppData/Roaming/npm/node_modules/fnf-after-effects-mcp/dist/index.js'],
  env: { ...process.env, AE_MCP_EXE: 'C:/Program Files/Adobe/Adobe After Effects 2026/Support Files/AfterFX.exe' },
  stderr: 'pipe',
});
let stderr = '';
transport.stderr?.on('data', chunk => { stderr += chunk.toString(); });
const client = new Client({ name: 'card-ae-production', version: '1.0.0' });
try {
  await client.connect(transport);
  for (let i = 0; i < calls.length; i++) {
    const call = calls[i];
    const label = call.label || `${i}-${call.name}`;
    console.log(JSON.stringify({ calling: call.name, label }));
    const result = await client.callTool({ name: call.name, arguments: call.arguments || {} }, undefined, { timeout: call.timeout || 90000 });
    await writeFile(path.join(output, `${label}.json`), JSON.stringify(result, null, 2));
    const data = result.structuredContent || result.content?.filter(c => c.type === 'text').map(c => { try { return JSON.parse(c.text); } catch { return c.text; } });
    console.log(JSON.stringify({ label, isError: result.isError || false, data: call.quiet ? 'saved' : data }));
    if (call.requireEmptyProject && (data?.result?.numItems !== 0 || data?.result?.dirty)) {
      throw new Error('Build stopped: the current AE project is not empty and clean. Existing work was preserved.');
    }
    if (result.isError || data?.ok === false || data?.result?.ok === false || data?.result?.failed > 0) {
      process.exitCode = 1;
      console.error(`Stopped after failed MCP call ${label}; inspect the recorded state before resuming.`);
      break;
    }
  }
} finally {
  await writeFile(path.join(output, 'server.log'), stderr);
  await client.close();
}
