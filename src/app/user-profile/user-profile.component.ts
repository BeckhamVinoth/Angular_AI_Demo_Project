import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { UserProfileDataService } from './user-profile-data.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss',
})
export class UserProfileComponent {
  private readonly dataService = inject(UserProfileDataService);

  profile = toSignal(this.dataService.getProfile(), { initialValue: undefined });
}
