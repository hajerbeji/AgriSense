import { Injectable, inject } from '@angular/core';
import { HttpInterceptorFn, HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom, catchError, throwError, from, switchMap } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('agri_token');
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req).pipe(catchError(err => {
    const refresh = localStorage.getItem('agri_refresh');
    if (err.status === 401 && refresh && !req.url.endsWith('/auth/refresh')) {
      const base = ((window as any).__AGRISENSE_API__ || 'http://localhost:3000') + '/api/v1';
      return from(fetch(`${base}/auth/refresh`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refreshToken: refresh }) }).then(async response => {
        if (!response.ok) throw new Error('Refresh token expired or revoked');
        return response.json();
      })).pipe(switchMap(result => {
        localStorage.setItem('agri_token', result.accessToken);
        return next(req.clone({ setHeaders: { Authorization: `Bearer ${result.accessToken}` } }));
      }), catchError(refreshError => {
        localStorage.removeItem('agri_token');
        localStorage.removeItem('agri_refresh');
        localStorage.removeItem('agri_user');
        window.location.assign('/');
        return throwError(() => refreshError);
      }));
    }
    if (err.status === 401) {
      localStorage.removeItem('agri_token');
      localStorage.removeItem('agri_refresh');
      localStorage.removeItem('agri_user');
      window.location.assign('/');
    }
    return throwError(() => err);
  }));
};

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  api = ((window as any).__AGRISENSE_API__ || 'http://localhost:3000') + '/api/v1';
  token$ = new BehaviorSubject<string | null>(localStorage.getItem('agri_token'));
  async login(email: string, password: string) { const r: any = await firstValueFrom(this.http.post(`${this.api}/auth/login`, { email, password })); localStorage.setItem('agri_token', r.accessToken); localStorage.setItem('agri_refresh', r.refreshToken); localStorage.setItem('agri_user', JSON.stringify(r.user)); this.token$.next(r.accessToken); return r; }
  logout() { const refresh = localStorage.getItem('agri_refresh'); if (refresh) this.http.post(`${this.api}/auth/logout`, { refreshToken: refresh }).subscribe(); localStorage.clear(); this.token$.next(null); }
  get user() { return JSON.parse(localStorage.getItem('agri_user') || 'null'); }
  dashboard() { return this.http.get<any>(`${this.api}/dashboard`); }
  dashboardStream(onData: (data: any) => void, onError?: (error: unknown) => void) {
    const controller = new AbortController();
    const token = localStorage.getItem('agri_token');
    fetch(`${this.api}/dashboard/stream`, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: controller.signal })
      .then(async response => {
        if (!response.ok || !response.body) throw new Error(`SSE ${response.status}`);
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const chunk = await reader.read();
          if (chunk.done) break;
          buffer += decoder.decode(chunk.value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const event of events) {
            const line = event.split('\n').find(value => value.startsWith('data:'));
            if (line) onData(JSON.parse(line.slice(5).trim()));
          }
        }
        if (!controller.signal.aborted) onError?.(new Error('SSE connection closed'));
      })
      .catch(error => { if (!controller.signal.aborted) onError?.(error); });
    return controller;
  }
  smartMap() { return this.http.get<any[]>(`${this.api}/map`); }
  rules() { return this.http.get<any[]>(`${this.api}/rules`); }
  incidents() { return this.http.get<any[]>(`${this.api}/incidents`); }
  readings() { return this.http.get<any[]>(`${this.api}/analytics`); }
  analyticsReadings(params: any = {}) { const cleanParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')) as Record<string, string | number | boolean>; return this.http.get<any>(`${this.api}/analytics/extended/readings`, { params: cleanParams }); }
  analyticsSummary(params: any = {}) {
    const cleanParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')) as Record<string, string | number | boolean>;
    return this.http.get<any>(`${this.api}/analytics/extended/summary`, { params: cleanParams });
  }
  audit() { return this.http.get<any[]>(`${this.api}/audit`); }
  resources(kind: string) { return this.http.get<any[]>(`${this.api}/resources/${kind}`); }
  recommendations(params: any = {}) {
    const cleanParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')) as Record<string, string | number | boolean>;
    return this.http.get<any[]>(`${this.api}/recommendations`, { params: cleanParams });
  }
  updateRecommendationStatus(id: string, status: string) { return this.http.patch(`${this.api}/recommendations/${id}/status`, { status }); }
  createFarm(body: any) { return this.http.post(`${this.api}/resources/farms`, body); }
  updateFarm(id: string, body: any) { return this.http.patch(`${this.api}/resources/farms/${id}`, body); }
  createZone(body: any) { return this.http.post(`${this.api}/resources/zones`, body); }
  updateZone(id: string, body: any) { return this.http.patch(`${this.api}/resources/zones/${id}`, body); }
  createCrop(body: any) { return this.http.post(`${this.api}/resources/crops`, body); }
  updateCrop(id: string, body: any) { return this.http.patch(`${this.api}/resources/crops/${id}`, body); }
  createDevice(body: any) { return this.http.post(`${this.api}/resources/devices`, body); }
  updateDevice(id: string, body: any) { return this.http.patch(`${this.api}/resources/devices/${id}`, body); }
  updateIncident(id: string, status: string) { return this.http.patch(`${this.api}/incidents/${id}/status`, { status }); }
  assignIncident(id: string, userId: string) { return this.http.patch(`${this.api}/incidents/${id}/assign`, { userId }); }
  incidentHistory(id: string) { return this.http.get<any[]>(`${this.api}/incidents/${id}/history`); }
  addIncidentComment(id: string, comment: string) { return this.http.post(`${this.api}/incidents/${id}/comments`, { comment }); }
  users() { return this.http.get<any[]>(`${this.api}/admin/users`); }
  organizations() { return this.http.get<any[]>(`${this.api}/admin/organizations`); }
  createUser(body: any) { return this.http.post(`${this.api}/admin/users`, body); }
  updateUser(id: string, body: any) { return this.http.patch(`${this.api}/admin/users/${id}`, body); }
  createOrganization(body: any) { return this.http.post(`${this.api}/admin/organizations`, body); }
  createRule(body: any) { return this.http.post(`${this.api}/rules`, body); }
  updateRule(id: string, body: any) { return this.http.patch(`${this.api}/rules/${id}`, body); }
  exportCsv() { return this.http.get(`${this.api}/analytics/export`, { responseType: 'text' }); }
}
