import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-plays-list-shell',
    templateUrl: './plays-list-shell.page.html',
    standalone: true,
    imports: [RouterOutlet],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaysListShellPage implements OnInit {
    constructor(
        private titleService: Title
    ){}

    ngOnInit(): void {
        this.titleService.setTitle('Board tracker');
    }
}
