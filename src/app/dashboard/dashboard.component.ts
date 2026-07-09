import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { DashboardDataService } from './dashboard-data.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly dataService = inject(DashboardDataService);

  stats = toSignal(this.dataService.getStats(), { initialValue: [] });
  activities = toSignal(this.dataService.getActivities(), { initialValue: [] });
}
