import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App implements OnInit {
    private _store = inject(Store);

    protected readonly title = signal('play-meepleit');

    ngOnInit() {
        this._store.dispatch(new InitializeAuth());
    }
}
