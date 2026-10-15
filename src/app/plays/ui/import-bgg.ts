import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-import-bgg',
    template: `
    <mat-card class="bgg-import-card">
        <div class="bgg-import-content">
            <h2 class="bgg-import-title">Import your tabletop legacy.</h2>
            <p class="bgg-import-text">Sync your entire collection and play history from BoardGameGeek. We'll handle the metadata, you handle the strategy.</p>
            <button mat-flat-button class="bgg-import-button"
                [routerLink]="['/bgg-plays']">
                IMPORT FROM BGG
            </button>
        </div>
    </mat-card>
    `,
    styleUrls: ['./import-bgg.scss'],
    imports: [MatCardModule, MatButtonModule, RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true
})
export class ImportBgg {}
