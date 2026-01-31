import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile } from '../../../shared/data-access/user/user.types';
import { StatCardComponent } from '../../ui/stat-card/stat-card';
import { ProfileState } from '../../data-access/profile/profile.state';
import { EDateFilter } from '../../data-access/profile/profile.types';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from '../../data-access/profile/profile.actions';
import { combineLatest, map, Observable, shareReplay, withLatestFrom } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { LogoComponent } from '../../../shared/ui/logo/logo';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DateFilterDialog } from '../../../shared/ui/date-filter-dialog/date-filter-dialog';

@Component({
    selector: 'app-profile-page',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    providers: [provideNativeDateAdapter()],
    imports: [
    FormsModule,
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
    RouterLink,
    StatCardComponent,
    GameItem,
    LogoComponent,
],
})
export class ProfilePage {
    private _store = inject(Store);
    private _titleService = inject(Title);
    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _destroyRef = inject(DestroyRef);
    private _dialog = inject(MatDialog);

    private _authUser$ = this._store.select(UserState.profile);
    private _$authUser = this._store.selectSignal(UserState.profile);
    private _startEndDatesFilter$ = this._store.select(ProfileState.startEndDatesFilter);
    public $dateFilter = this._store.selectSignal(ProfileState.selectors.dateFilter);
    public $sessionPlays = this._store.selectSignal(ProfileState.selectors.sessionPlays);
    public $totalSessionPlaysCount = this._store.selectSignal(ProfileState.selectors.totalSessionPlaysCount);
    public $totalPlaysByFilter = this._store.selectSignal(ProfileState.totalPlaysByFilter);
    public $groupedSessionPlays = this._store.selectSignal(ProfileState.groupedSessionPlays);
    public $winningRate = this._store.selectSignal(ProfileState.winningRate);
    public $hIndex = this._store.selectSignal(ProfileState.hIndex);

    date: Date | null = null;

    protected userProfile: IProfile;
    protected eDateFilter = EDateFilter;
    protected _queryFilterDate$: Observable<EDateFilter>;
    protected _queryMonth$: Observable<string | null>;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<DateFilterDialog, any>;

    constructor() {
        this._titleService.setTitle('Profile');

        this.userProfile = this._route.snapshot.data['profile'];

        // ?filter=month&month=january-2026
        this._queryFilterDate$ = this._route.queryParams.pipe(
            map((params) => params['filter']),
            shareReplay({ bufferSize: 1, refCount: true })
        );

        this._queryMonth$ = this._route.queryParams.pipe(
            map((params) => params['month']),
            shareReplay({ bufferSize: 1, refCount: true })
        );

        combineLatest([this._queryFilterDate$, this._queryMonth$]).pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(([filter, month]) => {
            this._store.dispatch(new SetDateFilter(
                filter as EDateFilter,
                month as string
            ));
        });

        this._startEndDatesFilter$.pipe(
            withLatestFrom(this._authUser$),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(([dates, authUser]) => {
            this._store.dispatch([
                new FetchSessionPlays(authUser?.uid as string, dates),
                new FetchTotalSessionPlaysCount(authUser?.uid as string)
            ]);
        });
    }

    // protected onSelectionChange(event: MatChipListboxChange): void {
    //     this._store.dispatch(new SetDateFilter(event.value as EDateFilter));

    //     this._router.navigate(['/', 'profile', this._$authUser()?.uid], {
    //         queryParams: {
    //             ['filter']: event.value
    //         },
    //         queryParamsHandling: 'merge'
    //     });
    // }

    protected openDateFilterDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        this.dialogRef = this._dialog.open(DateFilterDialog, {
            width: '375px',
            disableClose: true,
            data: { label: 'Our AI is retrieving game information, as we don\'t have it yet.' },
            enterAnimationDuration,
            exitAnimationDuration,
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const queryParams: Record<string, string | number | boolean | readonly (string | number | boolean)[]> = {
                    ['filter']: result.filter
                };

                if (result.filter === EDateFilter.MONTH && result.month) {
                    const date = new Date(result.month);
                    const monthName = date.toLocaleString('default', { month: 'long' }).toLowerCase();
                    const year = date.getFullYear();
                    queryParams['month'] = `${monthName}-${year}`;
                }

                this._store.dispatch(new SetDateFilter(result.filter, queryParams['month'] as string));

                this._router.navigate(['/', 'profile', this._$authUser()?.uid], {
                    queryParams,
                    queryParamsHandling: 'merge'
                });
            }
        });
    }
}
