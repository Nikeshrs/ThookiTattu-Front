import { Component, inject, signal, viewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Hospital } from '../application/hospital';
import { Section, Row, localTime, sections } from '../domain/catalog';
@Component({ imports: [FormsModule], templateUrl: './records.html' })
export class Records {
  h = inject(Hospital);
  s = inject(ActivatedRoute).snapshot.data['section'] as Section;
  fields = this.s.fields.filter((f) => f.type !== 'password');
  query = '';
  draft: Row = { id: 0 };
  busy = signal(false);
  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('editor');
  profile = false;
  dispensing = false;
  writable = this.s.writers.includes(this.h.user()!.role);
  editable = !['bills', 'payments'].includes(this.s.key);
  filtered() {
    return this.h
      .rows(this.s.key)
      .filter((r) =>
        [r.id, ...this.fields.map((f) => this.h.display(r, f))]
          .join(' ')
          .toLowerCase()
          .includes(this.query.toLowerCase()),
      );
  }
  related() {
    const id = this.draft.id;
    const visits = this.h.rows('appointments').filter((r) => r['patientId'] === id);
    const consultations = this.h
      .rows('consultations')
      .filter((r) => visits.some((v) => v.id === r['appointmentId']));
    const bills = this.h.rows('bills').filter((r) => r['patientId'] === id);
    return this.h
      .allowed()
      .filter((s) =>
        ['vitals', 'appointments', 'consultations', 'prescriptions', 'bills', 'payments'].includes(
          s.key,
        ),
      )
      .map((s) => ({
        s,
        rows: this.h
          .rows(s.key)
          .filter(
            (r) =>
              r['patientId'] === id ||
              (s.key === 'consultations' && consultations.includes(r)) ||
              (s.key === 'prescriptions' && consultations.some((c) => c.id === r['consultationId'])) ||
              (s.key === 'payments' && bills.some((b) => b.id === r['billId'])),
          ),
      }));
  }
  open(row?: Row, profile = false, dispensing = false) {
    this.profile = profile;
    this.dispensing = dispensing;
    this.h.error.set('');
    this.draft = row ? { ...row } : { id: 0 };
    if (!row)
      for (const f of this.s.fields) {
        if (f.type === 'datetime-local') this.draft[f.key] = localTime();
        if (f.type === 'checkbox') this.draft[f.key] = true;
        if (f.options) this.draft[f.key] = f.options[0];
      }
    this.dialog().nativeElement.showModal();
  }
  async save() {
    if (this.busy()) return;
    this.busy.set(true);
    const { password, ...record } = this.draft;
    try {
      await this.h.api.post(
        this.dispensing ? 'dispense/' + record.id : this.s.key,
        this.s.key === 'staff' ? { staff: record, password } : record,
      );
      this.dialog().nativeElement.close();
      this.query = '';
      await this.h.refresh();
    } catch (e) {
      this.h.fail(e);
    } finally {
      this.busy.set(false);
    }
  }
}

