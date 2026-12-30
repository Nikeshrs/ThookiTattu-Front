import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Gateway } from '../application/hospital';
@Injectable()
export class HttpGateway implements Gateway {
  private http = inject(HttpClient);
  get<T>(path: string) {
    return firstValueFrom(this.http.get<T>('/api/' + path));
  }
  post<T>(path: string, data: unknown) {
    return firstValueFrom(
      this.http.post<T>('/api/' + path, data, { headers: { 'X-Hospital': '1' } }),
    );
  }
}
