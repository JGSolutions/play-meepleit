import { Directive, HostBinding, HostListener } from '@angular/core';

@Directive({
    selector: '[appCollapsibleToolbar]',
    standalone: true
})
export class CollapsibleToolbarDirective {
    private lastScrollTop = 0;

    @HostBinding('class.toolbar-hidden') isHidden = false;
    @HostBinding('class.app-collapsible-toolbar') isCollapsible = true;

    @HostListener('window:scroll')
    onWindowScroll() {
        const currentScroll = window.scrollY || document.documentElement.scrollTop;

        // Don't do anything if we haven't scrolled enough or are at the top
        if (Math.abs(currentScroll - this.lastScrollTop) <= 10) return;

        // At the very top, always show
        if (currentScroll <= 0) {
            this.isHidden = false;
            this.lastScrollTop = 0;
            return;
        }

        if (currentScroll > this.lastScrollTop) {
            // Scrolling Down
            this.isHidden = true;
        } else {
            // Scrolling Up
            this.isHidden = false;
        }

        this.lastScrollTop = currentScroll;
    }
}
