/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable()
export class ImportPlaysService {
    private _http = inject(HttpClient);

    public getImportedPlays(username: string, startDate: string, endDate: string): Observable<{results: any[]}> {
        return this._http.get<{results: any[]}>(`${environment.cloudServerApi}/plays-by-date?username=${ username }&start=${startDate}&end=${endDate}`);
    }
}
