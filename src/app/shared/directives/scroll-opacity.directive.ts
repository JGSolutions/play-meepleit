import { computed, Directive, input, OnDestroy, signal } from '@angular/core';

/**
 * Directive that exposes a scroll-driven opacity value as a CSS custom
 * property (`--scroll-opacity`) on the host element.
 *
 * Usage:
 *   <mat-toolbar appScrollOpacity [threshold]="165">...</mat-toolbar>
 *
 *   .scroll-toolbar::before {
 *     content: '';
 *     position: absolute;
 *     inset: 0;
 *     background-color: var(--mat-sys-surface-container);
 *     opacity: var(--scroll-opacity, 0);
 *   }
 *
 * The property ramps from 0 (at the top of the page) to 1 once the user
 * has scrolled past `threshold` pixels. Consumers decide which property
 * to bind it to (background opacity, blur strength, etc.), so the host's
 * own content is never affected.
 */
@Directive({
    selector: '[appScrollOpacity]',
    standalone: true,
    host: {
        '[style.--scroll-opacity]': 'opacity()',
    },
})
export class ScrollOpacityDirective implements OnDestroy {
    /** Number of pixels scrolled before opacity reaches 1. Defaults to 165. */
    readonly threshold = input<number>(165);

    private readonly scrollY = signal(0);

    readonly opacity = computed(() =>
        Math.min(this.scrollY() / this.threshold(), 1)
    );

    constructor() {
        if (typeof window === 'undefined') return;
        window.addEventListener('scroll', this._onScroll, { passive: true });
    }

    private readonly _onScroll = () => {
        this.scrollY.set(window.scrollY);
    };

    ngOnDestroy(): void {
        if (typeof window === 'undefined') return;
        window.removeEventListener('scroll', this._onScroll);
    }
}
