import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
@Component({
  imports: [RouterOutlet],
  template: `<main class="auth">
    <div class="welcome">
      <div class="brand"><i></i>ThookiTattu Hospital</div>
      <svg viewBox="0 0 600 240" aria-hidden="true">
        <g fill="none" stroke="currentColor">
          @for (n of lines; track n) {
            <path
              [attr.d]="
                'M-10 ' +
                (120 + n * 3) +
                ' Q120 ' +
                (100 - n * 6) +
                ' 205 120 T400 120 T620 ' +
                (110 + n * 4)
              "
            />
          }
        </g>
        <path
          fill="none"
          stroke="white"
          stroke-width="4"
          d="M0 120H220l24 -42 27 91 33 -147 36 181 26 -83 H600"
        />
      </svg>
      <div>
        <small>STAFF PORTAL</small>
        <h1>Hospital management</h1>
        <p>Patient care, scheduling, pharmacy and finance</p>
      </div>
    </div>
    <section><router-outlet /></section>
  </main>`,
})
export class AuthLayout {
  lines = Array.from({ length: 40 }, (_, i) => i - 20);
}
