import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { APP_VERSION } from '../../../../environments/app-version';

@Component({
    selector: 'app-user-menu',
    templateUrl: './user-menu.component.html',
    styleUrls: ['./user-menu.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatIconModule, RouterModule, MatDividerModule],
})
export class UserMenuComponent {
    userId = input.required<string>();
    photoUrl = input.required<string>();
    displayName = input.required<string>();
    email = input.required<string | null | undefined>();
    logout = output<void>();

    version = APP_VERSION;

    protected onLogoutClick() {
        this.logout.emit();
    }
}
