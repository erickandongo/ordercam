import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'splash', pathMatch: 'full' },
  {
    path: 'splash',
    loadComponent: () => import('./pages/splash/splash.page').then(m => m.SplashPage),
  },
  {
    path: 'onboarding',
    loadComponent: () => import('./pages/onboarding/onboarding.page').then(m => m.OnboardingPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login.page').then(m => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register/register.page').then(m => m.RegisterPage),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage),
  },
  {
    path: 'business/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/business-detail/business-detail.page').then(m => m.BusinessDetailPage),
  },
  {
    path: 'meal/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/meal-detail/meal-detail.page').then(m => m.MealDetailPage),
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/cart/cart.page').then(m => m.CartPage),
  },
  {
    path: 'order/:id/tracking',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/order-tracking/order-tracking.page').then(m => m.OrderTrackingPage),
  },
  {
    path: 'order/:id/payment',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/payment/payment.page').then(m => m.PaymentPage),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile.page').then(m => m.ProfilePage),
  },
  {
    path: 'reviews/:businessId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/reviews/reviews.page').then(m => m.ReviewsPage),
  },
  // Business owner routes
  {
    path: 'biz-setup',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-setup/biz-setup.page').then(m => m.BizSetupPage),
  },
  {
    path: 'biz-dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-dashboard/biz-dashboard.page').then(m => m.BizDashboardPage),
  },
  {
    path: 'biz-menu',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-menu/biz-menu.page').then(m => m.BizMenuPage),
  },
  {
    path: 'biz-meal-form',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-meal-form/biz-meal-form.page').then(m => m.BizMealFormPage),
  },
  {
    path: 'biz-orders',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-orders/biz-orders.page').then(m => m.BizOrdersPage),
  },
  {
    path: 'biz-order/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-order-detail/biz-order-detail.page').then(m => m.BizOrderDetailPage),
  },
  {
    path: 'biz-payments',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-payments/biz-payments.page').then(m => m.BizPaymentsPage),
  },
  {
    path: 'biz-reviews',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-reviews/biz-reviews.page').then(m => m.BizReviewsPage),
  },
  {
    path: 'biz-stats',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/biz-stats/biz-stats.page').then(m => m.BizStatsPage),
  },
  {
    path: 'review-form',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/review-form/review-form.page').then(m => m.ReviewFormPage),
  },
  // Admin routes
  {
    path: 'admin-dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.page').then(m => m.AdminDashboardPage),
  },
  {
    path: 'admin-users',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin-users/admin-users.page').then(m => m.AdminUsersPage),
  },
  {
    path: 'admin-businesses',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin-businesses/admin-businesses.page').then(m => m.AdminBusinessesPage),
  },
  { path: '**', redirectTo: 'splash' },
];
