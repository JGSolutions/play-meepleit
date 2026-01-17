import { ChangeDetectionStrategy, Component, inject} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngxs/store';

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
    private fb = inject(FormBuilder);
    private store = inject(Store);

    protected frmPlay: FormGroup;

    constructor() {
        this.frmPlay = this.fb.group({
            comments: ['', []]
        });
    }

    protected handlerSave() {
        const formData = this.frmPlay.value;
        console.log('Form data:', formData);
        // Handle save logic here
    }

    protected goBack() {
        // this._location.back();
    }
}
