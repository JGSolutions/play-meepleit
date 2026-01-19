import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ILogPlay } from '../../../shared/types/plays.types';
import { MatIconModule } from '@angular/material/icon';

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
export class ViewPlayPage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _route = inject(ActivatedRoute);
    // private _destroyRef = inject(DestroyRef);

    readonly templateKeywords = signal(['Terraforming Mars']);

    protected sessionPlay: ILogPlay;

    constructor() {
        this._titleService.setTitle('Edit Play');

        this.sessionPlay = this._route.snapshot.data['play'];

        console.log(this.sessionPlay);
    }
}
