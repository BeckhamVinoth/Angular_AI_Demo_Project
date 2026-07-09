import { z } from 'zod';

export const StatCardSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  change: z.string().regex(/^[+-]\d+(\.\d+)?%$/),
  trend: z.enum(['up', 'down']),
});

export type StatCard = z.infer<typeof StatCardSchema>;

export const ActivitySchema = z.object({
  id: z.number().int().positive(),
  user: z.string().min(1),
  action: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['Completed', 'Pending', 'Failed']),
});

export type Activity = z.infer<typeof ActivitySchema>;

export const UserProfileSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  email: z.string().email(),
  role: z.string().min(1),
  avatarUrl: z.string().url(),
  department: z.string().min(1),
  location: z.string().min(1),
  joinedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
