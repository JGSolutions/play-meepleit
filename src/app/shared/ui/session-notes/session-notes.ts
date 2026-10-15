import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { INotesAnalysis } from '../../types/plays.types';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

@Component({
    selector: 'app-session-notes',
    standalone: true,
    imports: [MatIconModule, MatChipsModule],
    templateUrl: './session-notes.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrls: ['./session-notes.scss'],
})
export class SessionNotes {
    public width = input<number>(110);
    public notesAnalysis = input<INotesAnalysis | null>(null);
}
