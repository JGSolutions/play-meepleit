import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-bgg-username',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule
    ],
    template: `
        <div class="input-phase" key="input">
            <section class="bgg-hero">
                <div class="hero-content">
                    <img src="assets/BGG.webp" alt="BGG Logo" class="bgg-logo">
                    <div class="hero-text">
                        <h2>BoardGameGeek Sync</h2>
                        <p>Import your plays from BGG into Meepleit.</p>
                    </div>
                </div>

                <div class="sync-section">
                    <mat-form-field appearance="outline" class="username-field">
                        <mat-label>BGG Username</mat-label>
                        <input matInput type="text" [(ngModel)]="bggUsername" placeholder="Enter your BGG username" (keyup.enter)="onSync()">
                        <mat-icon matPrefix>person</mat-icon>
                    </mat-form-field>

                    <button mat-flat-button color="primary" class="sync-btn" [disabled]="!bggUsername() || isSyncing()" (click)="onSync()">
                        <mat-icon>sync</mat-icon>
                        Sync Plays
                    </button>
                </div>
            </section>
        </div>
    `,
    styles: [`
        .input-phase {
            animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .bgg-hero {
            margin-bottom: 1.5rem;
            background: linear-gradient(135deg, rgba(255, 87, 34, 0.15) 0%, rgba(26, 26, 26, 0.5) 100%);
            border-radius: 1.5rem;
            padding: 1.5rem;
            border: 1px solid rgba(255, 87, 34, 0.25);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .hero-content {
            display: flex;
            align-items: center;
            gap: 1.5rem;
            margin-bottom: 1.5rem;
        }
        .hero-content .bgg-logo {
            width: 100px;
            height: 100px;
            object-fit: contain;
            filter: drop-shadow(0 5px 15px rgba(0, 0, 0, 0.2));
        }
        .hero-content .hero-text h2 {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 800;
            color: #fff;
            letter-spacing: -0.02em;
        }
        .hero-content .hero-text p {
            margin: 0.25rem 0 0;
            color: rgba(255, 255, 255, 0.6);
            font-size: 0.95rem;
            line-height: 1.4;
        }
        .sync-section {
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
        .sync-section .username-field {
            width: 100%;
        }
        .sync-section .username-field ::ng-deep .mat-mdc-text-field-wrapper {
            background-color: rgba(255, 255, 255, 0.05);
        }
        .sync-section .sync-btn {
            height: 56px;
            border-radius: 0.75rem;
            font-weight: 700;
            font-size: 1.1rem;
            background: #ff5722 !important;
            color: white !important;
            box-shadow: 0 4px 14px rgba(255, 87, 34, 0.4);
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sync-section .sync-btn:not(:disabled):hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(255, 87, 34, 0.6);
            filter: brightness(1.1);
        }
        .sync-section .sync-btn mat-icon {
            margin-right: 0.5rem;
        }
        @media (max-width: 480px) {
            .hero-content {
                flex-direction: column;
                text-align: center;
                gap: 1rem;
            }
            .hero-content .bgg-logo {
                width: 80px;
                height: 80px;
            }
            .hero-content .hero-text h2 {
                font-size: 1.25rem;
            }
        }
    `]
})
export class BggUsernameComponent {
    public isSyncing = input<boolean>(false);
    public sync = output<string>();

    public bggUsername = signal('');

    onSync() {
        if (this.bggUsername() && !this.isSyncing()) {
            this.sync.emit(this.bggUsername());
        }
    }
}
