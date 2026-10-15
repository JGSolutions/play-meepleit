import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-bgg-username',
    standalone: true,
    imports: [
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule
    ],
    templateUrl: './bgg-username.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './bgg-username.scss'
})
export class BggUsername {
    public isSyncing = input<boolean>(false);
    public sync = output<string>();

    public bggUsername = signal('');

    onSync() {
        if (this.bggUsername() && !this.isSyncing()) {
            this.sync.emit(this.bggUsername());
        }
    }
}
