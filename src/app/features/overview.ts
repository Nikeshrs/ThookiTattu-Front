import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Hospital } from '../application/hospital';
import { localTime, money, Row } from '../domain/catalog';
@Component({
  imports: [RouterLink],
  template: ` <div class="heading">
      <div>
        <small>{{ reports ? 'THOOKITATTU HOSPITAL' : 'STAFF WORKSPACE' }}</small>
        <h1>{{ reports ? 'Reports & analytics' : 'Overview' }}</h1>
        <p>{{ reports ? 'All records as of ' : '' }}{{ today }}</p>
      </div>
      @if (reports) {
        <button (click)="print()">Print report</button>
      } @else {
        <button class="light" (click)="h.refresh()">Refresh</button>
      }
    </div>
    <div class="cards">
      @for (s of h.allowed(); track s.key) {
        <a class="card" [routerLink]="['/', s.key]"
          >{{ s.title }}<strong>{{ h.rows(s.key).length }}</strong></a
        >
      }
    </div>
    @if (h.canReport()) {
      <h2>Financial summary</h2>
      <div class="cards finance">
        <div class="card">
          Total billed<strong>{{ money(total('bills')) }}</strong>
        </div>
        <div class="card">
          Payments received<strong>{{ money(total('payments')) }}</strong>
        </div>
        <div class="card">
          Outstanding<strong>{{ money(total('bills') - total('payments')) }}</strong>
        </div>
      </div>
      @if (reports) {
        <h2>Payments by method</h2>
        @for (method of methods; track method) {
          <div class="bar">
            {{ method
            }}<progress
              [value]="total('payments', method)"
              [max]="total('payments') || 1"
            ></progress
            >{{ money(total('payments', method)) }}
          </div>
        }
      }
    }
    @if (h.data()['appointments']) {
      @if (reports) {
        <h2>Visit outcomes</h2>
        @for (status of statuses; track status) {
          <div class="bar">
            {{ status
            }}<progress
              [value]="count(status)"
              [max]="h.rows('appointments').length || 1"
            ></progress
            >{{ count(status) }}
          </div>
        }
      }
      <h2>Today's schedule</h2>
      <div class="panel">
        @for (a of visits(); track a.id) {
          <div class="line">
            <b>{{ a['startsAt'].slice(11, 16) }}</b> {{ h.label('patients', a['patientId']) }} ·
            {{ h.label('doctors', a['doctorId']) }} <span class="pill">{{ a['status'] }}</span>
          </div>
        } @empty {
          <p>No appointments today.</p>
        }
      </div>
    }
    @if (h.data()['medicines']) {
      <h2>Inventory alerts</h2>
      <div class="panel">
        @for (m of alerts(); track m.id) {
          <div class="line">{{ m['name'] }} · {{ m['stock'] }} units · Expires {{ m['expiry'] }}</div>
        } @empty {
          <p>No expired medicines or stock below 10 units.</p>
        }
      </div>
    }`,
})
export class Overview {
  h = inject(Hospital);
  reports = inject(ActivatedRoute).snapshot.data['reports'];
  today = localTime().slice(0, 10);
  money = money;
  statuses = ['Scheduled', 'Completed', 'Cancelled'];
  methods = ['Cash', 'Card', 'Transfer', 'UPI'];
  count(status: string) {
    return this.h.rows('appointments').filter((r) => r['status'] === status).length;
  }
  total(key: string, method?: string) {
    return (
      this.h
        .rows(key)
        .filter((r) => !method || r['method'] === method)
        .reduce((sum, r) => sum + Math.round(r['amount'] * 100), 0) / 100
    );
  }
  alerts() {
    return this.h.rows('medicines').filter((m) => m['stock'] < 10 || m['expiry'] < this.today);
  }
  visits() {
    return this.h
      .rows('appointments')
      .filter((r) => r['startsAt'].startsWith(this.today))
      .sort((a, b) => a['startsAt'].localeCompare(b['startsAt']));
  }
  print() {
    window.print();
  }
}

