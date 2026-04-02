import { Routes } from '@angular/router';
import {adminGuard, authGuard} from "./guard/auth.guard";

export const routes: Routes = [
  {
    path: 'draw',
    loadComponent: ()=> import('./component/game/game.component'),
    canActivate: [authGuard],
  },
  {
    path: 'register',
    loadComponent: ()=> import('./component/register/register.component'),
  },
  {
    path: 'login',
    loadComponent: ()=> import('./component/login/login.component'),
  },
  {
    path: 'final-result/:id',
    loadComponent: ()=> import('./component/final-result/final-result.component'),
    canActivate: [authGuard],
  },
  {
    path: 'history',
    loadComponent: ()=> import('./component/history/history.component'),
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    loadComponent: ()=> import('./component/profile/profile.component'),
    canActivate: [authGuard],
  },
  {
    path: 'home',
    loadComponent: ()=> import('./component/home/home.component'),
    canActivate: [authGuard],
  },
  {
    path: 'admin',
    loadComponent: ()=> import('./component/admin/admin.component'),
    canActivate: [adminGuard],
  },
  {
    path: '**',
    redirectTo: 'login',
  }
];
