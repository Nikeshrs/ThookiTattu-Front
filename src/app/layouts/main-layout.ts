import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Hospital } from '../application/hospital';
import { groups } from '../domain/catalog';
@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: ` <div class="shell">
    <aside [class.open]="open" (click)="open = false">
      <div class="brand">
        <i></i>
        <div>ThookiTattu<span>HOSPITAL</span></div>
      </div>
      <nav>
        <a routerLink="/" routerLinkActive="selected" [routerLinkActiveOptions]="{ exact: true }"
          >Overview</a
        >
        @for (group of groups; track group) {
          @if (visible(group).length) {
            <small>{{ group }}</small>
          }
          @for (s of visible(group); track s.key) {
            <a [routerLink]="['/', s.key]" routerLinkActive="selected">{{ s.title }}</a>
          }
        }
        @if (h.canReport()) {
          <a routerLink="/reports" routerLinkActive="selected">Reports & analytics</a>
        }
      </nav>
    </aside>
    <main>
      <header>
        <button class="menu" (click)="open = !open">Menu</button><span>ThookiTattu Hospital</span>
        <div class="spacer"></div>
        <b>{{ h.user()?.name }}</b><span class="pill">{{ h.user()?.role }}</span
        ><button class="light" (click)="h.logout()">Sign out</button>
      </header>
      <section class="content">
        @if (h.error()) {
          <p role="alert">{{ h.error() }}</p>
        }
        @if (h.loading()) {
          <p>Updating records…</p>
        }
        <router-outlet />
      </section>
    </main>
  </div>`,
})
export class MainLayout {
  h = inject(Hospital);
  open = false;
  groups = groups;
  visible(group: string) {
    return this.h.allowed().filter((s) => s.group === group);
  }
  ngOnInit() {
    void this.h.refresh();
  }
}
