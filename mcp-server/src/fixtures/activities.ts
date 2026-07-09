import type { Activity } from '../schemas.js';

// Mirrors DashboardComponent.activities in src/app/dashboard/dashboard.component.ts
export const activitiesFixture: Activity[] = [
  { id: 1, user: 'Alice Johnson', action: 'Placed an order', date: '2026-07-09', status: 'Completed' },
  { id: 2, user: 'Ben Carter', action: 'Requested refund', date: '2026-07-08', status: 'Pending' },
  { id: 3, user: 'Chloe Diaz', action: 'Updated profile', date: '2026-07-08', status: 'Completed' },
  { id: 4, user: 'David Evans', action: 'Payment failed', date: '2026-07-07', status: 'Failed' },
  { id: 5, user: 'Ella Foster', action: 'Placed an order', date: '2026-07-07', status: 'Completed' },
];
