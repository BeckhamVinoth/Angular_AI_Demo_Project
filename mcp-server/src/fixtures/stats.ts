import type { StatCard } from '../schemas.js';

// Mirrors DashboardComponent.stats in src/app/dashboard/dashboard.component.ts
export const statsFixture: StatCard[] = [
  { label: 'Total Revenue', value: '$48,320', change: '+12.4%', trend: 'up' },
  { label: 'Active Users', value: '3,215', change: '+5.1%', trend: 'up' },
  { label: 'New Orders', value: '842', change: '-2.3%', trend: 'down' },
  { label: 'Conversion Rate', value: '4.6%', change: '+0.8%', trend: 'up' },
];
