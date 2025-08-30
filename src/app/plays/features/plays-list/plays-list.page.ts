import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-plays-list',
    templateUrl: './plays-list.page.html',
    styleUrls: ['./plays-list.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaysListPage implements OnInit {
    constructor(
        private _store: Store,
        private titleService: Title,
        ){}

    ngOnInit(): void {
        const title = `Board`;

        this.titleService.setTitle(title);
    }
}
