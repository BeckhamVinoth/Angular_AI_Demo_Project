#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerGetDashboardStats } from './tools/get-dashboard-stats.js';
import { registerGetRecentActivities } from './tools/get-recent-activities.js';

const server = new McpServer({
  name: 'dashboard-data-mcp',
  version: '0.1.0',
});

registerGetDashboardStats(server);
registerGetRecentActivities(server);

const transport = new StdioServerTransport();
await server.connect(transport);
