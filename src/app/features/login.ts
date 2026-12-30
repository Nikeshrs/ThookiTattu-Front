import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Hospital } from '../application/hospital';
import { User } from '../domain/catalog';
@Component({
  imports: [FormsModule],
  template: `<form (ngSubmit)="submit()" ngNativeValidate>
    <small>THOOKITATTU HOSPITAL</small>
    <h1>{{ h.setup() ? 'Create administrator' : 'Staff sign in' }}</h1>
    <p>
      {{
        h.setup()
          ? 'Set up the first account for this hospital.'
          : 'Enter your staff credentials to continue.'
      }}
    </p>
    @if (h.setup()) {
      <label>Full name<input required name="name" [(ngModel)]="name" autocomplete="name" /></label>
    }
    <label
      >Email address<input
        required
        type="email"
        name="email"
        [(ngModel)]="email"
        autocomplete="username"
    /></label>
    <label
      >Password<input
        required
        type="password"
        name="password"
        [(ngModel)]="password"
        [attr.autocomplete]="h.setup() ? 'new-password' : 'current-password'"
        minlength="10"
        maxlength="128"
    /></label>
    @if (h.setup()) {
      <p>Use at least 10 characters.</p>
    }
    @if (h.error()) {
      <p role="alert">{{ h.error() }}</p>
    }
    <button [disabled]="busy()">
      {{ busy() ? 'Please wait…' : h.setup() ? 'Create account' : 'Sign in' }} →
    </button>
  </form>`,
})
export class Login {
  h = inject(Hospital);
  name = '';
  email = '';
  password = '';
  busy = signal(false);
  async submit() {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.h.api.post<User>(this.h.setup() ? 'setup' : 'login', {
        name: this.name,
        email: this.email,
        password: this.password,
      });
      await this.h.router.navigateByUrl('/');
    } catch (e) {
      this.h.fail(e);
    } finally {
      this.busy.set(false);
    }
  }
}

