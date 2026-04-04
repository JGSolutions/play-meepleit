import { ChangeDetectionStrategy, Component, inject, AfterViewInit, ViewChild, ElementRef, DestroyRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngxs/store';
import { SessionPlayState } from '../../log-play/data-access/session-play/session-play.state';
import { NotesPageConfig } from '../../log-play/features/log-notes/notes.types';
import { injectNavigationState } from '../../shared/utils/navigation.utils';
import { SetSessionPlayByProperty } from '../../log-play/data-access/session-play/session-play.actions';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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

    protected frmPlay: FormGroup;
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected ss$ = this._store.select(SessionPlayState.selectors.selectedLogPlay);

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();
        console.log(this._navigationState?.initialValue);

        // this.ss$.subscribe((data) => {
        //     console.log('ss$', data);
        // });

        this.frmPlay = this.fb.group({
            comments: [this._navigationState?.initialValue || '', []]
        });

        this._returnUrl = this._navigationState?.returnUrl || '';

        this._route.paramMap.pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((params) => {
            const id = params.get('id');

            if (id) {
                // this._store.dispatch(new FetchPlaysForGame(this.profile.uid || '', id));
            }
        });
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.commentsTextarea.nativeElement.focus();
        }, 0);
    }

    protected handlerSave() {
        console.log(this.frmPlay.value.comments,  this.$selectedLogPlay())
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$selectedLogPlay()?.id as string,
            this.frmPlay.value.comments,
            'notes'
        )).subscribe(() => {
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
