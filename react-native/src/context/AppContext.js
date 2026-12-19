import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { STORAGE_KEYS, DEFAULT_FAVORITES, DEFAULT_INTEGRATIONS } from '../utils/constants';
import { parseCommand } from '../services/intentService';
import { placeOrder } from '../services/orderService';

const AppContext = createContext(null);

const defaultProfile = { name: '', emergencyContact: '' };

export function AppProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [profile, setProfile] = useState(defaultProfile);
  const [favorites, setFavorites] = useState(DEFAULT_FAVORITES);
  const [integrations, setIntegrations] = useState(DEFAULT_INTEGRATIONS);
  const [history, setHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastResponse, setLastResponse] = useState('');
  const [pendingOrder, setPendingOrder] = useState(null); // {item, service}
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [ob, prof, fav, hist, integ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
          AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
          AsyncStorage.getItem(STORAGE_KEYS.HISTORY),
          AsyncStorage.getItem(STORAGE_KEYS.INTEGRATIONS),
        ]);
        if (ob === '1') setHasOnboarded(true);
        if (prof) setProfile(JSON.parse(prof));
        if (fav) setFavorites(JSON.parse(fav));
        if (hist) setHistory(JSON.parse(hist));
        if (integ) setIntegrations(JSON.parse(integ));
      } catch (e) {
        console.warn('Hydration failed', e);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  const persist = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Persist failed', key, e);
    }
  };

  const completeOnboarding = async (newProfile) => {
    const next = { ...defaultProfile, ...newProfile };
    setProfile(next);
    setHasOnboarded(true);
    await AsyncStorage.multiSet([
      [STORAGE_KEYS.ONBOARDED, '1'],
      [STORAGE_KEYS.PROFILE, JSON.stringify(next)],
      [STORAGE_KEYS.FAVORITES, JSON.stringify(favorites)],
      [STORAGE_KEYS.INTEGRATIONS, JSON.stringify(integrations)],
    ]);
  };

  const updateProfile = async (patch) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    await persist(STORAGE_KEYS.PROFILE, next);
  };

  const setFavoriteMeal = async (item) => {
    // Keep the chosen item first; ensure it exists in the list.
    const rest = favorites.filter((f) => f.id !== item.id);
    const next = [item, ...rest];
    setFavorites(next);
    await persist(STORAGE_KEYS.FAVORITES, next);
  };

  const toggleIntegration = async (key) => {
    const next = {
      ...integrations,
      [key]: { ...integrations[key], connected: !integrations[key].connected },
    };
    setIntegrations(next);
    await persist(STORAGE_KEYS.INTEGRATIONS, next);
  };

  const addHistory = async (order) => {
    const next = [order, ...history].slice(0, 20);
    setHistory(next);
    await persist(STORAGE_KEYS.HISTORY, next);
  };

  const clearHistory = async () => {
    setHistory([]);
    await persist(STORAGE_KEYS.HISTORY, []);
  };

  const resetAll = async () => {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    setHasOnboarded(false);
    setProfile(defaultProfile);
    setFavorites(DEFAULT_FAVORITES);
    setIntegrations(DEFAULT_INTEGRATIONS);
    setHistory([]);
    setPendingOrder(null);
    setActiveOrder(null);
    setLastTranscript('');
    setLastResponse('');
  };

  const speak = (text) => {
    if (!text) return;
    try {
      Speech.stop();
      Speech.speak(text, { rate: 0.95, pitch: 1.0 });
    } catch (e) {
      // Speech may be unavailable on some emulators; fail silently.
    }
  };

  /**
   * Handle a transcript from voice or typed input.
   * Returns the parsed intent so the UI can navigate if needed.
   */
  const handleTranscript = async (transcript) => {
    const text = (transcript || '').trim();
    if (!text) return null;
    setLastTranscript(text);
    setIsProcessing(true);
    const intent = parseCommand(text);
    let response = intent.reply;
    let nav = null;

    try {
      switch (intent.type) {
        case 'ORDER_FAVOURITE_FOOD': {
          const fav = favorites[0];
          if (!fav) {
            response = "You don't have a favourite meal saved yet. Add one in your favourites.";
            nav = { screen: 'Favorites' };
          } else if (!integrations.chowdeck?.connected) {
            response = 'Chowdeck is not connected. Please connect it in settings first.';
            nav = { screen: 'Settings' };
          } else {
            setPendingOrder({ item: fav, service: 'Chowdeck' });
            response = `I found your favourite, ${fav.name} from ${fav.restaurant}. Should I place the order on Chowdeck?`;
            nav = { screen: 'ConfirmOrder' };
          }
          break;
        }
        case 'ORDER_FOOD': {
          nav = { screen: 'Favorites' };
          response = intent.entities?.service
            ? `Which meal would you like to order from ${intent.entities.service}? You can pick a favourite below.`
            : 'Which meal would you like to order? Pick one of your favourites below.';
          break;
        }
        case 'SHOW_HISTORY':
          nav = { screen: 'History' };
          break;
        case 'SHOW_FAVOURITES':
          nav = { screen: 'Favorites' };
          break;
        case 'EMERGENCY_CONTACT': {
          const contact = profile.emergencyContact;
          response = contact
            ? `Your emergency contact is ${contact}. Use your phone dialer to call them now.`
            : 'You have not set an emergency contact yet. Add one in settings.';
          nav = { screen: 'Settings' };
          break;
        }
        default:
          break;
      }
    } finally {
      setLastResponse(response);
      setIsProcessing(false);
      speak(response);
    }

    return { intent, response, nav };
  };

  const confirmPendingOrder = async () => {
    if (!pendingOrder) return { ok: false, error: 'NO_PENDING' };
    setIsProcessing(true);
    try {
      const result = await placeOrder({
        item: pendingOrder.item,
        service: pendingOrder.service,
        address: 'Home',
      });
      if (result.ok) {
        setActiveOrder(result.order);
        await addHistory(result.order);
        setPendingOrder(null);
        const msg = `Done. Your ${result.order.itemName} order was placed on ${result.order.service}. Delivery in ${result.order.eta}.`;
        setLastResponse(msg);
        speak(msg);
        return result;
      } else {
        const msg = result.message || 'Sorry, I could not place the order.';
        setLastResponse(msg);
        speak(msg);
        return result;
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelPendingOrder = () => {
    setPendingOrder(null);
    const msg = 'Okay, I cancelled that order.';
    setLastResponse(msg);
    speak(msg);
  };

  const value = useMemo(
    () => ({
      hydrated,
      hasOnboarded,
      profile,
      favorites,
      integrations,
      history,
      isProcessing,
      lastTranscript,
      lastResponse,
      pendingOrder,
      activeOrder,
      completeOnboarding,
      updateProfile,
      setFavoriteMeal,
      toggleIntegration,
      clearHistory,
      resetAll,
      handleTranscript,
      confirmPendingOrder,
      cancelPendingOrder,
      setPendingOrder,
      speak,
    }),
    [hydrated, hasOnboarded, profile, favorites, integrations, history, isProcessing, lastTranscript, lastResponse, pendingOrder, activeOrder]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
