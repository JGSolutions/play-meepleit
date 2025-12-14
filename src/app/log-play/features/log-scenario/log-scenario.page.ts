import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-log-scenario',
    templateUrl: './log-scenario.page.html',
    styleUrls: ['./log-scenario.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ]
})
export class LogScenarioPage {
    private titleService = inject(Title);

    constructor() {
        this.titleService.setTitle('Log Scenario');
    }
}
