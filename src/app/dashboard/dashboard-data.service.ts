import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface StatCard {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
}

export interface Activity {
  id: number;
  user: string;
  action: string;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

const API_BASE = '/api/dashboard';

@Injectable({ providedIn: 'root' })
export class DashboardDataService {
  private readonly http = inject(HttpClient);

  getStats(): Observable<StatCard[]> {
    return this.http
      .get<{ stats: StatCard[] }>(`${API_BASE}/stats`)
      .pipe(map((response) => response.stats));
  }

  getActivities(limit?: number): Observable<Activity[]> {
    const params = limit ? new HttpParams().set('limit', limit) : undefined;
    return this.http
      .get<{ activities: Activity[]; nextCursor?: string }>(`${API_BASE}/activities`, { params })
      .pipe(map((response) => response.activities));
  }
}
