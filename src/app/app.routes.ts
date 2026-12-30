import { inject } from '@angular/core';
import { Routes, Router, CanActivateFn } from '@angular/router';
import { Hospital } from './application/hospital';
import { sections } from './domain/catalog';
const signedIn: CanActivateFn = async () => {
  const router = inject(Router);
  return (await inject(Hospital).session()) || router.parseUrl('/auth/login');
};
export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () => import('./layouts/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'login',
        canActivate: [
          async () => {
            const router = inject(Router);
            return !(await inject(Hospital).session()) || router.parseUrl('/');
          },
        ],
        loadComponent: () => import('./features/login').then((m) => m.Login),
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  {
    path: '',
    canActivate: [signedIn],
    loadComponent: () => import('./layouts/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/overview').then((m) => m.Overview),
      },
      {
        path: 'reports',
        canActivate: [() => inject(Hospital).canReport() || inject(Router).parseUrl('/')],
        loadComponent: () => import('./features/overview').then((m) => m.Overview),
        data: { reports: true },
      },
      ...sections.map((s) => ({
        path: s.key,
        data: { section: s },
        canActivate: [() => inject(Hospital).allowed().includes(s) || inject(Router).parseUrl('/')],
        loadComponent: () => import('./features/records').then((m) => m.Records),
      })),
    ],
  },
  { path: '**', redirectTo: '' },
];
