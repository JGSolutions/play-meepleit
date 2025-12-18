import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import {MatButtonToggleChange, MatButtonToggleModule} from '@angular/material/button-toggle';

@Component({
    selector: 'app-log-score',
    templateUrl: './log-score.page.html',
    styleUrls: ['./log-score.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        MatButtonToggleModule
    ]
})
export class LogScorePage {
    private titleService = inject(Title);

    constructor() {
        this.titleService.setTitle('Log Score');
    }

    protected toggleSolo(evt: MatButtonToggleChange) {
        console.log(evt.value);
    }

    protected toggleOutcome(evt: MatButtonToggleChange) {
        console.log(evt.value);
    }

    protected handleLogPlay() {
        console.warn('dkdkdk')
    }
}
