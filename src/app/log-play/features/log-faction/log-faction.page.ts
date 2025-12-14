import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-log-faction',
    templateUrl: './log-faction.page.html',
    styleUrls: ['./log-faction.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ]
})
export class LogFactionPage {
    private titleService = inject(Title);

    constructor() {
        this.titleService.setTitle('Log Faction');
    }
}
