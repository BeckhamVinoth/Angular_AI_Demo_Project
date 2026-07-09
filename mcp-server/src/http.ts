import cors from 'cors';
import express from 'express';
import { activitiesFixture } from './fixtures/activities.js';
import { statsFixture } from './fixtures/stats.js';
import { userProfileFixture } from './fixtures/user.js';
import { ActivitySchema, StatCardSchema, UserProfileSchema } from './schemas.js';

const app = express();
app.use(cors());

app.get('/api/dashboard/stats', (_req, res) => {
  const stats = statsFixture.map((stat) => StatCardSchema.parse(stat));
  res.json({ stats });
});

app.get('/api/dashboard/activities', (req, res) => {
  const limitParam = req.query['limit'];
  const limit = typeof limitParam === 'string' ? Number.parseInt(limitParam, 10) : undefined;

  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 100)) {
    res.status(400).json({ error: 'limit must be an integer between 1 and 100' });
    return;
  }

  const sliced = typeof limit === 'number' ? activitiesFixture.slice(0, limit) : activitiesFixture;
  const activities = sliced.map((activity) => ActivitySchema.parse(activity));
  res.json({ activities, nextCursor: undefined });
});

app.get('/api/user/profile', (_req, res) => {
  const profile = UserProfileSchema.parse(userProfileFixture);
  res.json({ profile });
});

const port = process.env['HTTP_PORT'] ? Number.parseInt(process.env['HTTP_PORT'], 10) : 4300;
app.listen(port, () => {
  console.log(`dashboard-data HTTP API listening on http://localhost:${port}`);
});
