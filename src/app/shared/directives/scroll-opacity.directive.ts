import { computed, Directive, input, OnDestroy, signal } from '@angular/core';

/**
 * Directive that applies a scroll-driven opacity to its host element.
 *
 * Usage:
 *   <div appScrollOpacity [threshold]="165"></div>
 *
 * The host element's opacity transitions from 0 (at the top) to 1
 * once the user has scrolled past `threshold` pixels.
 */
@Directive({
    selector: '[appScrollOpacity]',
    standalone: true,
    host: {
        '[style.opacity]': 'opacity()',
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
        // Use the modern host listener via addEventListener rather than decorator
        window.addEventListener('scroll', this._onScroll, { passive: true });
    }

    private readonly _onScroll = () => {
        this.scrollY.set(window.scrollY);
    };

    ngOnDestroy(): void {
        window.removeEventListener('scroll', this._onScroll);
    }
}
