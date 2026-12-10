import { Client } from 'file:///C:/Users/naone/AppData/Roaming/npm/node_modules/fnf-after-effects-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from 'file:///C:/Users/naone/AppData/Roaming/npm/node_modules/fnf-after-effects-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';
import { mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// External MCP diagnostic. This does not prove native tool availability in chat.
const output = path.resolve('artifacts/ae-mcp-check');
await mkdir(output, { recursive: true });
const transport = new StdioClientTransport({
  command: 'C:/nvm4w/nodejs/node.exe',
  args: ['C:/Users/naone/AppData/Roaming/npm/node_modules/fnf-after-effects-mcp/dist/index.js'],
  env: { ...process.env, AE_MCP_EXE: 'C:/Program Files/Adobe/Adobe After Effects 2026/Support Files/AfterFX.exe' },
  stderr: 'pipe',
});
let stderr = '';
transport.stderr?.on('data', chunk => { stderr += chunk.toString(); });
const client = new Client({ name: 'card-ae-connection-diagnostic', version: '1.0.0' });
try {
  console.log(JSON.stringify({ context: 'external stdio diagnostic', user: os.userInfo().username, home: os.homedir(), tmp: os.tmpdir(), node: process.execPath }));
  await client.connect(transport);
  const inventory = await client.listTools();
  await writeFile(path.join(output, 'tools.json'), JSON.stringify(inventory, null, 2));
  console.log(JSON.stringify({ initialized: true, tools: inventory.tools.map(t => t.name) }));
  for (const [file, name, args] of [
    ['skills', 'ae_get_skill', {}],
    ['clean-rig', 'ae_get_skill', { name: 'ae-clean-rig' }],
    ['project-info', 'ae_project_info', {}],
  ]) {
    console.log(JSON.stringify({ calling: name, args }));
    const result = await client.callTool({ name, arguments: args }, undefined, { timeout: 90000 });
    await writeFile(path.join(output, `${file}.json`), JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ tool: name, result: file === 'project-info' ? result : { isError: result.isError ?? false, saved: `${file}.json` } }));
    if (result.isError) process.exitCode = 1;
  }
} catch (error) {
  process.exitCode = 1;
  console.error(error.message);
} finally {
  await writeFile(path.join(output, 'server.log'), stderr);
  await client.close();
}
