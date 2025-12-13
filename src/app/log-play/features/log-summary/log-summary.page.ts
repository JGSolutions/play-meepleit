import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-log-summary',
    templateUrl: './log-summary.page.html',
    styleUrls: ['./log-summary.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ]
})
export class LogSummaryPage {
    private titleService = inject(Title);

    constructor() {
        this.titleService.setTitle('Play Summary');
    }
}
