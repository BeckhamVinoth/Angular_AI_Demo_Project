import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { activitiesFixture } from '../fixtures/activities.js';
import { ActivitySchema } from '../schemas.js';

const inputShape = {
  limit: z.number().int().min(1).max(100).optional(),
  cursor: z.string().optional(),
};

export function registerGetRecentActivities(server: McpServer): void {
  server.tool(
    'get_recent_activities',
    'Returns the recent activity feed (user actions with status). ' +
      'Fixture-backed for now; `cursor` is accepted but unused until a real backend is wired in.',
    inputShape,
    async ({ limit }) => {
      const sliced = typeof limit === 'number' ? activitiesFixture.slice(0, limit) : activitiesFixture;
      const activities = sliced.map((activity) => ActivitySchema.parse(activity));
      return {
        content: [{ type: 'text', text: JSON.stringify({ activities, nextCursor: undefined }) }],
      };
    },
  );
}
