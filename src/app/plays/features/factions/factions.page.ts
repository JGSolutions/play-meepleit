import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';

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
    private notesReturnService = inject(NotesReturnService);
    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = history.state;

        this._returnUrl = this._navigationState?.returnUrl || '';
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], { replaceUrl: true });
    }
}
