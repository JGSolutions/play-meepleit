import { Component, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-draft-session-banner',
    template: `
    <div class="draft-session-play-banner" [routerLink]="['/log-play', 'summary']">
        <div class="draft-session-info">
            <div class="pulsing-icon-container">
                <mat-icon>play_arrow</mat-icon>
            </div>
            <div class="draft-text">
                <span class="draft-title">Incomplete Session Play</span>
                <span class="draft-subtitle">Tap to resume your game</span>
            </div>
        </div>

        <button mat-icon-button
            class="draft-delete-btn"
            (click)="removeDraft.emit(); $event.stopPropagation()">
            <mat-icon>delete</mat-icon>
        </button>
    </div>
    `,
    styleUrls: ['./draft.scss'],
    imports: [MatIconModule, MatButtonModule, RouterModule],
    standalone: true
})
export class Draft {
    @Output() removeDraft = new EventEmitter<void>();
}
