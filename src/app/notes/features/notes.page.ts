import { ChangeDetectionStrategy, Component, inject, AfterViewInit, ViewChild, ElementRef, DestroyRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngxs/store';
import { NotesPageConfig } from '../../log-play/features/log-notes/notes.types';
import { injectNavigationState } from '../../shared/utils/navigation.utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FetchNotes, SaveNote, UpdateNoteContent } from '../data-access/notes.actions';
import { NotesState } from '../data-access/notes.state';
import { filter } from 'rxjs';

@Component({
    selector: 'app-notes',
    templateUrl: './notes.page.html',
    styleUrls: ['./notes.page.scss'],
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
export class NotesPage implements AfterViewInit {
    private fb = inject(FormBuilder);
    private _store = inject(Store);
    private router = inject(Router);
    private _route = inject(ActivatedRoute);
    private _destroyRef = inject(DestroyRef);

    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    @ViewChild('commentsTextarea') commentsTextarea!: ElementRef;

    protected frmPlay: FormGroup = this.fb.group({
        comments: ['', []]
    });
    // protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected content$ = this._store.select(NotesState.selectors.content);

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();
        console.log(this._navigationState?.initialValue);

        this.content$.pipe(
            filter((content) => !!content),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((data) => {
            this.frmPlay.patchValue({
                comments: data
            }, { emitEvent: false });
        });

        this.frmPlay.valueChanges.pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((val) => {
            this._store.dispatch(new UpdateNoteContent(val.comments));
        });


        this._returnUrl = this._navigationState?.returnUrl || '';

        this._route.paramMap.pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((params) => {
            const id = params.get('id');

            if (id) {
                this._store.dispatch(new FetchNotes(id));
            }
        });
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.commentsTextarea.nativeElement.focus();
        }, 0);
    }

    protected handlerSave() {
        this._store.dispatch(new SaveNote()).subscribe(() => {
            this.onBackHandler();
        });
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }
}
