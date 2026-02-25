import { MediaMatcher } from '@angular/cdk/layout';
import { isPlatformBrowser } from '@angular/common';
import { inject, Inject, Injectable, PLATFORM_ID, signal, OnDestroy } from '@angular/core'

@Injectable({ providedIn: 'root' })
export class MobileService implements OnDestroy {
    public readonly isMobile = signal(true);
    private readonly _mobileQuery!: MediaQueryList;
    private readonly _mobileQueryListener!: () => void;

    // eslint-disable-next-line @angular-eslint/prefer-inject
    constructor(@Inject(PLATFORM_ID) private platformId: object,) {
        if (isPlatformBrowser(this.platformId)) {
            const media = inject(MediaMatcher);

            this._mobileQuery = media.matchMedia('(max-width: 1024px)');
            const isMobileDevice = this._mobileQuery.matches && this._isProbablyMobileDevice();

            this.isMobile.set(isMobileDevice);

            this._mobileQueryListener = () => {
                const updatedMatch = this._mobileQuery.matches && this._isProbablyMobileDevice();
                this.isMobile.set(updatedMatch);
            };
        }

        this._mobileQuery.addEventListener('change', this._mobileQueryListener);
    }

    ngOnDestroy(): void {
        if (isPlatformBrowser(this.platformId)) {
            this._mobileQuery.removeEventListener('change', this._mobileQueryListener);
        }
    }

    private _isProbablyMobileDevice() {
        return /Mobi|Android|iPhone|iPod/i.test(navigator.userAgent);
    };
}
