import { ChangeDetectionStrategy, Component, inject, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { NotesReturnService } from './notes.service';

export interface NotesPageConfig {
    initialValue?: string;
    returnUrl?: string;
}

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
    private router = inject(Router);
    private notesReturnService = inject(NotesReturnService);

    private returnUrl: string;
    private navigationState: NotesPageConfig | null = null;

    @ViewChild('commentsTextarea') commentsTextarea!: ElementRef;

    protected frmPlay: FormGroup;
    protected $selectedLogPlay = this._store.selectSignal(LogPlayState.selectedLogPlay);

    constructor() {
        const navigation = this.router.currentNavigation();
        this.navigationState = (navigation?.extras?.state as NotesPageConfig) || null;

        this.frmPlay = this.fb.group({
            comments: [this.navigationState?.initialValue || '', []]
        });

        this.returnUrl = this.navigationState?.returnUrl || '';
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.commentsTextarea.nativeElement.focus();
        }, 0);
    }

    protected handlerSave() {
        const notes = this.frmPlay.value.comments;
        this.notesReturnService.setNotes(notes);
        this.onBackClickHandler()
    }

    protected onBackClickHandler() {
        this.router.navigate([this.returnUrl], { replaceUrl: true });
    }
}
