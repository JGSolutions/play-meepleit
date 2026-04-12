import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { Logo } from '../../shared/ui/logo/logo';
import { CollapsibleToolbarDirective } from '../../shared/directives/collapsible-toolbar.directive';

@Component({
    selector: 'app-bgg-plays',
    standalone: true,
    imports: [
        CommonModule,
        MatToolbarModule,
        MatIconModule,
        MatButtonModule,
        Logo,
        CollapsibleToolbarDirective
    ],
    templateUrl: './bgg-plays.page.html',
    styleUrl: './bgg-plays.page.scss'
})
export class BggPlaysPage {
    private titleService = inject(Title);

    constructor() {
        this.titleService.setTitle('BGG Plays - Meepleit');
    }
}
