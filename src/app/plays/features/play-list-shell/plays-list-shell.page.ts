import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
// import { Store } from '@ngxs/store';
import { Title } from '@angular/platform-browser';
// import { UsersActions } from '../../../shared/data-access/user/user.actions';
import { Router, RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-plays-list-shell',
    templateUrl: './plays-list-shell.page.html',
    standalone: true,
    imports: [RouterOutlet],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaysListShellPage implements OnInit {
    constructor(
        private titleService: Title,
        private _router: Router,
    ){}

    ngOnInit(): void {
        this.titleService.setTitle('Board tracker');
    }
}
