import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const DICT: Record<'fr' | 'en', Record<string, string>> = {
  fr: {
    'home.greeting':         'Bonjour',
    'home.title':            'Que souhaitez-vous manger ?',
    'home.search':           'Rechercher des restaurants...',
    'home.all':              'Tous',
    'home.allRestaurants':   'Tous les restaurants',
    'home.noResults':        'Aucun restaurant trouvé.',
    'home.error':            'Impossible de charger les restaurants.',
    'home.retry':            'Réessayer',
    'home.open':             'Ouvert',
    'home.closed':           'Fermé',
    'biz.dashboard':         'Tableau de bord',
    'biz.menu':              'Gestion du menu',
    'biz.menuSub':           'Ajouter, modifier ou supprimer des plats',
    'biz.orders':            'Commandes entrantes',
    'biz.ordersSub':         'Voir et gérer les commandes',
    'biz.payments':          'Paiements',
    'biz.paymentsSub':       'Confirmer les paiements reçus',
    'biz.reviews':           'Avis clients',
    'biz.reviewsSub':        'Voir et gérer les avis',
    'biz.stats':             'Statistiques',
    'biz.statsSub':          'Chiffres clés de votre restaurant',
    'biz.storeOpen':         'Ouvert — accepte les commandes',
    'biz.storeClosed':       'Fermé — n\'accepte pas les commandes',
    'biz.storeStatus':       'Statut du restaurant',
    'common.logout':         'Déconnexion',
    'common.back':           'Retour',
  },
  en: {
    'home.greeting':         'Hello',
    'home.title':            'What would you like to eat?',
    'home.search':           'Search restaurants...',
    'home.all':              'All',
    'home.allRestaurants':   'All restaurants',
    'home.noResults':        'No restaurants found.',
    'home.error':            'Could not load restaurants.',
    'home.retry':            'Tap to retry',
    'home.open':             'Open',
    'home.closed':           'Closed',
    'biz.dashboard':         'Business Dashboard',
    'biz.menu':              'Menu Management',
    'biz.menuSub':           'Add, edit or remove meals',
    'biz.orders':            'Incoming Orders',
    'biz.ordersSub':         'View and manage customer orders',
    'biz.payments':          'Payments',
    'biz.paymentsSub':       'Confirm received payments',
    'biz.reviews':           'Customer Reviews',
    'biz.reviewsSub':        'View and manage reviews',
    'biz.stats':             'Statistics',
    'biz.statsSub':          'Key metrics for your restaurant',
    'biz.storeOpen':         'Open — accepting orders',
    'biz.storeClosed':       'Closed — not accepting orders',
    'biz.storeStatus':       'Store status',
    'common.logout':         'Log out',
    'common.back':           'Back',
  },
};

@Injectable({ providedIn: 'root' })
export class LangService {
  private _lang$ = new BehaviorSubject<'fr' | 'en'>(
    (localStorage.getItem('ordercam_lang') as 'fr' | 'en') ?? 'fr',
  );

  readonly lang$ = this._lang$.asObservable();

  get current(): 'fr' | 'en' { return this._lang$.value; }

  toggle() {
    const next = this._lang$.value === 'fr' ? 'en' : 'fr';
    this._lang$.next(next);
    localStorage.setItem('ordercam_lang', next);
  }

  t(key: string): string {
    return DICT[this._lang$.value][key] ?? DICT['en'][key] ?? key;
  }
}
