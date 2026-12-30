import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { sections, Row, User, Field, balance, money } from '../domain/catalog';
export abstract class Gateway {
  abstract get<T>(path: string): Promise<T>;
  abstract post<T>(path: string, data: unknown): Promise<T>;
}
@Injectable({ providedIn: 'root' })
export class Hospital {
  api = inject(Gateway);
  router = inject(Router);
  user = signal<User | null>(null);
  setup = signal(false);
  error = signal('');
  loading = signal(false);
  data = signal<Record<string, Row[]>>({});
  allowed = computed(() =>
    sections.filter((s) => s.readers.includes(this.user()?.role ?? 'unknown')),
  );
  canReport = computed(() => ['Finance', 'Admin'].includes(this.user()?.role ?? ''));
  async session() {
    try {
      const s = await this.api.get<{ user: User | null; setup: boolean }>('session');
      this.user.set(s.user);
      this.setup.set(s.setup);
      this.error.set('');
    } catch {
      this.user.set(null);
      this.error.set('Cannot reach the hospital API. Start the backend and refresh.');
    }
    return this.user() !== null;
  }
  async refresh() {
    this.loading.set(true);
    this.error.set('');
    const current = this.user();
    try {
      const entries = await Promise.all(
        this.allowed().map(async (s) => [s.key, await this.api.get<Row[]>(s.key)] as const),
      );
      if (this.user() === current) this.data.set(Object.fromEntries(entries));
    } catch (e) {
      this.fail(e);
    } finally {
      this.loading.set(false);
    }
  }
  fail(e: any) {
    if (e.status === 401 && this.user()) {
      this.clear();
      void this.router.navigateByUrl('/auth/login');
    }
    this.error.set(
      e.error?.message ??
        (
          {
            401: 'Incorrect email or password.',
            403: 'Access denied.',
            429: 'Too many attempts. Try again in a minute.',
            400: 'Check the required fields and formats.',
          } as Record<number, string>
        )[e.status] ??
        'Request failed. Check the API and try again.',
    );
  }
  clear() {
    this.data.set({});
    this.user.set(null);
  }
  async logout() {
    try {
      await this.api.post('logout', {});
      this.clear();
      await this.router.navigateByUrl('/auth/login');
    } catch (e) {
      this.fail(e);
    }
  }
  rows(key: string) {
    return this.data()[key] ?? [];
  }
  label(key: string, id: number): string {
    const r = this.rows(key).find((x) => x.id === id);
    if (!r) return '#' + id;
    if (key === 'appointments')
      return (
        this.label('patients', r['patientId']) +
        ' · ' +
        r['startsAt'].slice(0, 16).replace('T', ' ') +
        ' · ' +
        this.label('doctors', r['doctorId'])
      );
    if (key === 'consultations')
      return '#' + id + ' · ' + this.label('appointments', r['appointmentId']);
    if (key === 'bills')
      return (
        '#' +
        id +
        ' · ' +
        this.label('patients', r['patientId']) +
        ' · ' +
        money(balance(r, this.rows('payments'))) +
        ' due'
      );
    return r['name'] + ' #' + id;
  }
  display(row: Row, f: Field) {
    const v = row[f.key];
    if (f.ref) return this.label(f.ref, v);
    if (f.key === 'balance') return money(balance(row, this.rows('payments')));
    if (f.type === 'money') return money(v);
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    if (f.type === 'datetime-local' || f.key === 'paidAt') return v?.slice(0, 16).replace('T', ' ');
    return v || v === 0 ? v : '—';
  }
}

