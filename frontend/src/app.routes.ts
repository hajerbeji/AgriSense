import { CanActivateFn, Router, Routes } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return localStorage.getItem('agri_token') ? true : router.parseUrl('/');
};

const protectedPaths = [
  'overview', 'organizations', 'farms', 'crops', 'devices', 'monitoring',
  'incidents', 'rules', 'recommendations', 'analytics', 'admin', 'audit', 'settings'
];

export const routes: Routes = [
  { path: '', loadComponent: () => import('./app.component').then(m => m.AppComponent) },
  ...protectedPaths.map(path => ({ path, canActivate: [authGuard], loadComponent: () => import('./app.component').then(m => m.AppComponent) })),
  { path: '**', redirectTo: '' }
];
