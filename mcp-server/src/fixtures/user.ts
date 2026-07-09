import type { UserProfile } from '../schemas.js';

// Mirrors UserProfileComponent in src/app/user-profile/user-profile.component.ts
export const userProfileFixture: UserProfile = {
  id: 1,
  name: 'Vinoth Kennady',
  email: 'vinoth.kennady@altimetrik.com',
  role: 'Product Manager',
  avatarUrl: 'https://i.pravatar.cc/150?u=vinoth.kennady',
  department: 'Platform Engineering',
  location: 'Bengaluru, India',
  joinedDate: '2022-03-14',
};
