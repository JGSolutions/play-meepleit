import { Component, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-draft-session-banner',
    templateUrl: './draft.html',
    styleUrls: ['./draft.scss'],
    imports: [MatIconModule, MatButtonModule, RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true
})
export class Draft {
    @Output() removeDraft = new EventEmitter<void>();
}
