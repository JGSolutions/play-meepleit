import { Component, computed, inject, OnInit, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';
import { SetSessionPlayByProperty } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { ExpansionSelection } from '../../../shared/ui/expansion-selection/expansion-selection';

@Component({
    selector: 'app-view-play',
    templateUrl: './view-play.page.html',
    styleUrls: ['./view-play.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterLink,
    ExpansionSelection
],
})
export class ViewPlayPage implements OnInit {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _notesReturnService = inject(NotesReturnService);

    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $expansionsById = this._store.selectSignal(SessionPlayState.expansionsById);

    protected $expansionList: Signal<string | undefined> = computed(() => {
        const expansions = this.$expansionsById();
        const selectedExp = this.$sessionPlay()?.expansionIds;

        if (!expansions || !selectedExp) {
            return;
        }

        return selectedExp?.map((e: string) => {
            return expansions[e].name;
        }).join(',');
    });

    constructor() {
        this._titleService.setTitle('Edit Play');
    }

    ngOnInit(): void {
        const notes = this._notesReturnService.getNotes();

        if (notes !== null) {
            this._store.dispatch(new SetSessionPlayByProperty(this.$sessionPlay()?.id as string, notes || '', 'notes'));
        }
    }

    protected navigateToNotes() {
        this._router.navigate(['/', 'log-play', 'notes'], {
            state: {
                initialValue: this.$sessionPlay()?.notes,
                returnUrl: `/view-play/${this.$sessionPlay()?.id}`,
            },
            replaceUrl: true
        });
    }
}
