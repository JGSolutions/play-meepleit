import { Component, DestroyRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FetchSessionPlayDraft } from '../../data-access/session-play/session-play.actions';
import { Store } from '@ngxs/store';
import { UserState } from '../../../shared/data-access/user/user.state';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FetchVariantsForGame } from '../../../shared/data-access/variants/variant.actions';

@Component({
    selector: 'app-log-play-shell',
    templateUrl: './log-play-shell.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet],
})
export class LogPlayShellPage {
    private readonly _store = inject(Store);
    private readonly _destroyRef = inject(DestroyRef);

    private readonly _sessionPlayState = this._store.selectSignal(UserState.userState);
    private readonly _selectedLogPlay = this._store.select(SessionPlayState.selectors.selectedLogPlay);

    constructor() {
        this._selectedLogPlay.pipe(
            filter((selectedLogPlay) => !!(selectedLogPlay?.gameId)),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((selectedLogPlay) => {
            this._store.dispatch(new FetchVariantsForGame([selectedLogPlay?.gameId || '']));
        });

        this._store.dispatch(new FetchSessionPlayDraft(this._sessionPlayState()?.uid || ''));
    }
}
