import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-user-menu',
    templateUrl: './user-menu.component.html',
    styleUrls: ['./user-menu.component.scss'],
    imports: [MatIconModule, RouterModule],
})
export class UserMenuComponent {
    // Inputs
    userId = input.required<string>();

    // Outputs
    logout = output<void>();

    protected onLogoutClick() {
        this.logout.emit();
    }
}
