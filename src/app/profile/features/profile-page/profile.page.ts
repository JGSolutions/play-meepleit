import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile } from '../../../shared/data-access/user/user.types';
import { StatCardComponent } from '../../ui/stat-card/stat-card';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { ProfileState } from '../../data-access/profile/profile.state';
import { EDateFilter } from '../../data-access/profile/profile.types';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from '../../data-access/profile/profile.actions';
import { combineLatest, map, Observable, shareReplay, withLatestFrom } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { LogoComponent } from '../../../shared/ui/logo/logo';

@Component({
    selector: 'app-profile-page',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
    RouterLink,
    MatChipsModule,
    StatCardComponent,
    GameItem,
    LogoComponent
],
})
export class ProfilePage implements OnInit {
    private _store = inject(Store);
    private _titleService = inject(Title);
    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _destroyRef = inject(DestroyRef);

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

    protected userProfile: IProfile;
    protected eDateFilter = EDateFilter;
    protected _queryFilterDate$: Observable<EDateFilter>;
    protected _queryMonth$: Observable<string | null>;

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
            console.log(month, filter);
            this._store.dispatch(new SetDateFilter(filter as EDateFilter));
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

    ngOnInit() {
        this._route.queryParams.subscribe(params => {
            const monthFilter = params['month-filter'];

            if (monthFilter) {
                const { month, year } = this._parseMonthFilter(monthFilter);

                if (month && year) {
                    this._fetchDataForMonth(year, month);
                }
            }
        });
    }

    private _parseMonthFilter(filter: string): { month: number | null, year: number | null } {
        // Split by hyphen
        const parts = filter.toLowerCase().split('-');

        if (parts.length !== 2) {
        console.error('Invalid month filter format');
        return { month: null, year: null };
        }

        const monthStr = parts[0];
        const yearStr = parts[1];

        // Map full month names to numbers
        const monthMap: Record<string, number> = {
        'january': 1,
        'february': 2,
        'march': 3,
        'april': 4,
        'may': 5,
        'june': 6,
        'july': 7,
        'august': 8,
        'september': 9,
        'october': 10,
        'november': 11,
        'december': 12
        };

        const month = monthMap[monthStr];
        const year = parseInt(yearStr);

        if (!month || isNaN(year)) {
            console.error('Invalid month or year');
            return { month: null, year: null };
        }

        return { month, year };
    }

    private _fetchDataForMonth(year: number, month: number) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59, 999);

        // this._store.dispatch([
        //     new FetchSessionPlays(this._$authUser()?.uid as string, { startDate, endDate }),
        //     new FetchTotalSessionPlaysCount(this._$authUser()?.uid as string)
        // ]);
    }

    protected onSelectionChange(event: MatChipListboxChange): void {
        this._store.dispatch(new SetDateFilter(event.value as EDateFilter));

        this._router.navigate(['/', 'profile', this._$authUser()?.uid], {
            queryParams: {
                ['filter']: event.value
            },
            queryParamsHandling: 'merge'
        });
    }
}
