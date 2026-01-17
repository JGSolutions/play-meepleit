import { ChangeDetectionStrategy, Component} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';

@Component({
    selector: 'app-log-notes',
    templateUrl: './log-notes.page.html',
    styleUrls: ['./log-notes.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        MatInputModule,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogNotesPage {

    // constructor(
    //     private _store: Store,
    //     private route: ActivatedRoute,
    //     private _location: NavigationService) {

    //     this.id$ = this.route.params.pipe(
    //         map((params) => params['id']),
    //         shareReplay(1)
    //     );
    // }

    protected handlerSave() {
        console.log('logg')
    }

    protected goBack() {
        // this._location.back();
    }
}
