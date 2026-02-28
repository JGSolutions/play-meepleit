import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Injects and retrieves the current navigation state or fallback to history state.
 * This is useful for retrieving data passed via router.navigate(['url'], { state: { ... } }).
 *
 * @returns The navigation state or null if not found.
 */
export function injectNavigationState<T>(): T | null {
    const router = inject(Router);

    // First try the current navigation (works in constructor/initialization)
    const navigation = router.currentNavigation() as { extras?: { state?: T } } | null;
    if (navigation?.extras?.state) {
        return navigation.extras.state;
    }

    // Fallback to history.state (works after navigation is complete or in lifecycle hooks)
    const historyState = history.state as T;
    if (historyState && typeof historyState === 'object' && 'navigationId' in historyState) {
        // history.state usually has a navigationId, but we want our custom properties
        // If it's just { navigationId: 1 }, it's effectively empty for our purposes
        const keys = Object.keys(historyState as object).filter(k => k !== 'navigationId');
        if (keys.length > 0) {
            return historyState;
        }
    }

    return null;
}
