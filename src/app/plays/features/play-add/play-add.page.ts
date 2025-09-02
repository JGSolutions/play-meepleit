import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { UsersActions } from '../../../shared/data-access/user/user.actions';
import { Router } from '@angular/router';
import { AI, getGenerativeModel } from '@angular/fire/ai';

@Component({
    selector: 'app-play-add',
    templateUrl: './play-add.page.html',
    styleUrls: ['./play-add.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayAddPage implements OnInit {
    private vertexAI = inject(AI);

    constructor(
        private _store: Store,
        private titleService: Title,
        private _router: Router,
    ){}

    ngOnInit() {
        this.titleService.setTitle('Add Play Log');

        this.run();
    }

    async run() {
        const model = getGenerativeModel(this.vertexAI,
          {
            model: "gemini-2.5-pro",
            tools: [{ googleSearch: {} } as any]
          });

        // Provide a prompt that contains text
        const prompt = `
            Please provide proper list of all gameplay scenarios for the board game "Europa Universalis: The Price of Power".

              - **Scenario Name:**
        `;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();
        console.log(text);
    }

    protected onSignOut() {
        this._store.dispatch(new UsersActions.SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login'])
        });
    }
}
