
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IBGGPlay } from './import-plays.types';

@Injectable()
export class ImportPlaysService {
    private _http = inject(HttpClient);

    public getImportedPlays(username: string, startDate: string, endDate: string): Observable<IBGGPlay[]> {
        return this._http.get<IBGGPlay[]>(`${environment.cloudServerApi}/plays-by-date?username=${ username }&start=${startDate}&end=${endDate}`);
    }
}
