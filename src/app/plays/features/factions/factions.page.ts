import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-factions',
    templateUrl: './factions.page.html',
    styleUrls: ['./factions.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule
    ]
})
export class FactionsPage {
    private router = inject(Router);

    private _returnUrl: string;
    constructor() {
        // this._navigationState = history.state;

        // this._returnUrl = this._navigationState?.returnUrl || '';
    }

    protected onBackClickHandler() {
        this.router.navigate([this._returnUrl], { replaceUrl: true });
    }
}
