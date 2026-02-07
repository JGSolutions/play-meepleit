import { Component, computed, inject, TemplateRef, ViewChild, ViewContainerRef } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Overlay, OverlayModule, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { FetchPlays } from '../../data-access/list-plays/list-plays.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { ListPlaysState } from '../../data-access/list-plays/list-plays.state';
import { ListPlayItem } from '../../ui/list-play-item/game-item/list-play-item';
import { LogoComponent } from '../../../shared/ui/logo/logo';
import { orderBy as _orderBy } from 'lodash';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';

@Component({
    selector: 'app-list-plays',
    templateUrl: './list-plays.page.html',
    styleUrls: ['./list-plays.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    OverlayModule,
    RouterModule,
    ListPlayItem,
    LogoComponent,
    CollapsibleToolbarDirective
],
})
export class ListPlaysPage {
    private _store = inject(Store);
    private _titleService = inject(Title);
    private _overlay = inject(Overlay);
    private _viewContainerRef = inject(ViewContainerRef);

    @ViewChild('userMenuTemplate') userMenuTemplate!: TemplateRef<unknown>;

    private overlayRef?: OverlayRef;

    public $plays = this._store.selectSignal(ListPlaysState.selectors.plays);
    public $authUser = this._store.selectSignal(UserState.userState);

    public $orderedPlays = computed(() => {
        return _orderBy(this.$plays(), (e) => e.loggedDate, 'desc');
    });

    constructor() {
        this._titleService.setTitle('Plays');
        this._store.dispatch(new FetchPlays(this.$authUser()?.uid as string));
    }

    protected onItemClickHandler(id: string) {
        console.log(id);
    }

    protected openUserMenu(event: MouseEvent) {
        if (!this.userMenuTemplate) {
            console.error('User menu template not found');
            return;
        }

        const target = event.currentTarget as HTMLElement;

        const positionStrategy = this._overlay.position()
            .flexibleConnectedTo(target)
            .withPositions([
                {
                    originX: 'end',
                    originY: 'bottom',
                    overlayX: 'end',
                    overlayY: 'top',
                    offsetY: -8
                }
            ]);

        this.overlayRef = this._overlay.create({
            positionStrategy,
            hasBackdrop: true,
            backdropClass: 'cdk-overlay-transparent-backdrop',
            scrollStrategy: this._overlay.scrollStrategies.reposition()
        });

        const portal = new TemplatePortal(this.userMenuTemplate, this._viewContainerRef);
        this.overlayRef.attach(portal);

        this.overlayRef.backdropClick().subscribe(() => this.closeUserMenu());
    }

    protected closeUserMenu() {
        if (this.overlayRef) {
            this.overlayRef.dispose();
            this.overlayRef = undefined;
        }
    }

    protected onLogout() {
        this.closeUserMenu();
        // TODO: Implement logout functionality
        console.log('Logout clicked');
    }

    protected navigateToProfile() {
        this.closeUserMenu();
    }
}
