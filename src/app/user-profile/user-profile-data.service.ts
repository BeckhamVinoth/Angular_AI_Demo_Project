import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
  department: string;
  location: string;
  joinedDate: string;
}

const API_BASE = '/api/user';

@Injectable({ providedIn: 'root' })
export class UserProfileDataService {
  private readonly http = inject(HttpClient);

  getProfile(): Observable<UserProfile> {
    return this.http
      .get<{ profile: UserProfile }>(`${API_BASE}/profile`)
      .pipe(map((response) => response.profile));
  }
}
