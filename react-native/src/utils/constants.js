export const STORAGE_KEYS = {
  ONBOARDED: '@voce_onboarded',
  PROFILE: '@voce_profile',
  FAVORITES: '@voce_favorites',
  HISTORY: '@voce_history',
  INTEGRATIONS: '@voce_integrations',
};

export const WAKE_WORD = 'voce';

export const DEFAULT_FAVORITES = [
  {
    id: 'fav_1',
    name: 'Jollof Rice & Chicken',
    restaurant: 'The Place',
    service: 'Chowdeck',
    price: 4500,
    eta: '25-35 min',
  },
  {
    id: 'fav_2',
    name: 'Chicken Sharwama',
    restaurant: 'Shawarma & Co',
    service: 'Chowdeck',
    price: 3000,
    eta: '20-30 min',
  },
];

export const DEFAULT_INTEGRATIONS = {
  chowdeck: { connected: true, label: 'Chowdeck', note: 'Food delivery' },
  uber: { connected: false, label: 'Uber', note: 'Rides' },
  whatsapp: { connected: true, label: 'WhatsApp', note: 'Messaging' },
};

export const QUICK_SUGGESTIONS = [
  'Voce, help me order my favourite food from Chowdeck',
  'Voce, what did I order last?',
  'Voce, show my favourite meals',
  'Voce, help me call my emergency contact',
];
