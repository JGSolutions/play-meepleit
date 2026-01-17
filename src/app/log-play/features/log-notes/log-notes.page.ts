import { ChangeDetectionStrategy, Component, inject, AfterViewInit, ViewChild, ElementRef} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngxs/store';
import { SetNotes } from '../../data-access/log-play/log-play.actions';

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
export class LogNotesPage implements AfterViewInit {
    private fb = inject(FormBuilder);
    private _store = inject(Store);

    @ViewChild('commentsTextarea') commentsTextarea!: ElementRef;

    protected frmPlay: FormGroup;

    constructor() {
        this.frmPlay = this.fb.group({
            comments: ['', []]
        });
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.commentsTextarea.nativeElement.focus();
        }, 0);
    }

    protected handlerSave() {
        const formData = this.frmPlay.value;
        console.log('Form data:', formData);
        // Handle save logic here

        this._store.dispatch(new SetNotes(this.frmPlay.value.comments));

        window.history.back();
    }

    protected onBackClickHandler() {
        window.history.back();
    }
}
