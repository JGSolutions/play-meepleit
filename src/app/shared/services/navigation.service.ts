import { inject, Injectable } from '@angular/core'
import { Router, NavigationStart } from '@angular/router'
import { filter, pairwise, Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NavigationService {
    public previousUrl: string | null = null;
    private routerSubscription: Subscription | undefined;
    private _router = inject(Router);

    public observeUrlChanges() {
        this.routerSubscription = this._router.events
        .pipe(
            filter((event): event is NavigationStart => event instanceof NavigationStart),
            pairwise() // Emit the previous and current NavigationStart events
        )
        .subscribe(([, current]) => {
            this.previousUrl = current.navigationTrigger === 'popstate' ?
                this._getPreviousUrlFromHistory() :
                this._router.url;

            // eslint-disable-next-line no-constant-binary-expression
            if (!sessionStorage.getItem('navUrl') !== null) {
                sessionStorage.setItem('navUrl', this.previousUrl as string);
            }
        });
    }

    private _getPreviousUrlFromHistory(): string | null {
        const history = window.history;
        return history.length > 1 ? history.state?.['navigationId'] : null;
    }

    public setUrl(url: string): void {
        sessionStorage.setItem('navUrl', url);
    }

    public clearUrl(): void {
        if (sessionStorage.getItem('navUrl') !== null) {
            sessionStorage.removeItem('navUrl');
        }
    }

    public back(defaultUrl?: string): void {
        if (sessionStorage.getItem('navUrl') !== null) {
            const url = sessionStorage.getItem('navUrl') as string;
            const [urlPart, queryString] = url.split('?');

            this.clearUrl();

            if (queryString) {
                const [param, value] = queryString.split('=');
                this._router.navigate(
                    [urlPart],
                    { queryParams: { [param]: value } }
                );
            } else {
                this._router.navigate([url]);
            }
        } else {
            this._router.navigate(defaultUrl ? [`/${defaultUrl}`] : ['/plays']);
        }
    }
}
