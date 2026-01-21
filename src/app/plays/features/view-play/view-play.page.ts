import { Component, inject, OnInit, signal } from '@angular/core';
// import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ILogPlay } from '../../../shared/types/plays.types';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';

@Component({
    selector: 'app-view-play',
    templateUrl: './view-play.page.html',
    styleUrls: ['./view-play.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterLink,
    // DatePipe
],
})
export class ViewPlayPage implements OnInit {
    private _titleService = inject(Title);
    // private _store = inject(Store);
    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _notesReturnService = inject(NotesReturnService);

    readonly templateKeywords = signal(['Terraforming Mars']);

    protected sessionPlay: ILogPlay;

    constructor() {
        this._titleService.setTitle('Edit Play');

        this.sessionPlay = this._route.snapshot.data['play'];
    }

    ngOnInit(): void {
        const notes = this._notesReturnService.getNotes();
        console.log('notes', notes);
    }

    protected navigateToNotes() {
        this._router.navigate(['/', 'log-play', 'notes'], {
            state: {
                initialValue: this.sessionPlay.notes,
                returnUrl: `/view-play/${this.sessionPlay.id}`,
            },
            replaceUrl: true
        });
    }
}
