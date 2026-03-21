import { Directive, TemplateRef, ViewContainerRef, inject, input, HostListener, OnDestroy } from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ConnectedPosition } from '@angular/cdk/overlay';

@Directive({
    selector: '[appOverlayTrigger]',
    standalone: true,
    exportAs: 'appOverlayTrigger',
})
export class OverlayTriggerDirective implements OnDestroy {
    private overlay = inject(Overlay);
    private viewContainerRef = inject(ViewContainerRef);

    // Template to display in the overlay
    appOverlayTrigger = input.required<TemplateRef<unknown>>();

    // Optional positioning configuration
    overlayPositions = input<ConnectedPosition[]>([
        {
            originX: 'end',
            originY: 'bottom',
            overlayX: 'end',
            overlayY: 'top',
            offsetY: -8
        }
    ]);

    // Optional backdrop class
    backdropClass = input<string>('cdk-overlay-transparent-backdrop');

    private overlayRef?: OverlayRef;

    @HostListener('click', ['$event'])
    onClick(event: MouseEvent) {
        event.stopPropagation();

        if (this.overlayRef) {
            this.close();
        } else {
            this.open(event.currentTarget as HTMLElement);
        }
    }

    private open(target: HTMLElement) {
        const template = this.appOverlayTrigger();
        if (!template) {
            console.error('Overlay template not provided');
            return;
        }

        const positionStrategy = this.overlay.position()
            .flexibleConnectedTo(target)
            .withPositions(this.overlayPositions());

        this.overlayRef = this.overlay.create({
            positionStrategy,
            hasBackdrop: true,
            backdropClass: this.backdropClass(),
            scrollStrategy: this.overlay.scrollStrategies.reposition()
        });

        const portal = new TemplatePortal(template, this.viewContainerRef);
        this.overlayRef.attach(portal);

        this.overlayRef.backdropClick().subscribe(() => this.close());
    }

    /** Close the overlay (e.g. after choosing a menu action). */
    public close(): void {
        if (this.overlayRef) {
            this.overlayRef.dispose();
            this.overlayRef = undefined;
        }
    }

    ngOnDestroy() {
        this.close();
    }
}
