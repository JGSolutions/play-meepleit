import { Component, computed, inject, HostListener } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { FetchPlays } from '../../data-access/list-plays/list-plays.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { ListPlaysState } from '../../data-access/list-plays/list-plays.state';
import { ListPlayItem } from '../../ui/list-play-item/game-item/list-play-item';
import { LogoComponent } from '../../../shared/ui/logo/logo';
import { orderBy as _orderBy } from 'lodash';

@Component({
    selector: 'app-list-plays',
    templateUrl: './list-plays.page.html',
    styleUrls: ['./list-plays.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
    ListPlayItem,
    LogoComponent
],
})
export class ListPlaysPage {
    private _store = inject(Store);
    private _titleService = inject(Title);

    public $plays = this._store.selectSignal(ListPlaysState.selectors.plays);
    public $authUser = this._store.selectSignal(UserState.userState);

    public $orderedPlays = computed(() => {
        return _orderBy(this.$plays(), (e) => e.loggedDate, 'desc');
    });

    constructor() {
        this._titleService.setTitle('Plays');
        this._store.dispatch(new FetchPlays(this.$authUser()?.uid as string));
    }

    protected onItemClickHandler(id: string) {
        console.log(id);
    }

    /* Scroll Behavior */
    public isToolbarHidden = false;
    private _lastScrollTop = 0;
    private _scrollThreshold = 50; // Minimum scroll amount to change state

    @HostListener('window:scroll')
    protected onWindowScroll() {
        const currentScroll = window.scrollY || document.documentElement.scrollTop;

        // Don't do anything if we haven't scrolled enough or are at the top
        if (Math.abs(currentScroll - this._lastScrollTop) <= 10) return;

        // At the very top, always show
        if (currentScroll <= 0) {
            this.isToolbarHidden = false;
            this._lastScrollTop = 0;
            return;
        }

        if (currentScroll > this._lastScrollTop) {
            // Scrolling Down
            this.isToolbarHidden = true;
        } else {
            // Scrolling Up
            this.isToolbarHidden = false;
        }

        this._lastScrollTop = currentScroll;
    }
}
