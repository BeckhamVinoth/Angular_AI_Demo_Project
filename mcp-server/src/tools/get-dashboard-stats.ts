import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { statsFixture } from '../fixtures/stats.js';
import { StatCardSchema } from '../schemas.js';

const inputShape = {
  period: z.enum(['today', '7d', '30d']).optional(),
};

export function registerGetDashboardStats(server: McpServer): void {
  server.tool(
    'get_dashboard_stats',
    'Returns dashboard KPI stat cards (revenue, active users, orders, conversion rate). ' +
      'Fixture-backed for now; `period` is accepted but ignored until a real backend is wired in.',
    inputShape,
    async () => {
      const stats = statsFixture.map((stat) => StatCardSchema.parse(stat));
      return {
        content: [{ type: 'text', text: JSON.stringify({ stats }) }],
      };
    },
  );
}
