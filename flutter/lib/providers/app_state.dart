import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/models.dart';
import '../services/intent_service.dart';
import '../services/order_service.dart';

class PendingOrder {
  final FavoriteMeal item;
  final String service;
  const PendingOrder({required this.item, required this.service});
}

class AppState extends ChangeNotifier {
  static const _kOnboarded = 'voce_onboarded';
  static const _kName = 'voce_name';
  static const _kContact = 'voce_contact';
  static const _kFavorites = 'voce_favorites';
  static const _kHistory = 'voce_history';
  static const _kIntegrations = 'voce_integrations';

  final FlutterTts _tts = FlutterTts();

  bool hydrated = false;
  bool hasOnboarded = false;
  String name = '';
  String emergencyContact = '';

  List<FavoriteMeal> favorites = List.of(defaultFavorites);
  List<OrderRecord> history = [];
  Map<String, bool> integrations = {
    'chowdeck': true,
    'uber': false,
    'whatsapp': true,
  };

  bool isProcessing = false;
  String lastTranscript = '';
  String lastResponse = '';
  PendingOrder? pendingOrder;
  OrderRecord? activeOrder;

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    hasOnboarded = prefs.getBool(_kOnboarded) ?? false;
    name = prefs.getString(_kName) ?? '';
    emergencyContact = prefs.getString(_kContact) ?? '';

    final favRaw = prefs.getString(_kFavorites);
    if (favRaw != null && favRaw.isNotEmpty) {
      final list = (jsonDecode(favRaw) as List).cast<dynamic>();
      favorites = list
          .map((e) => FavoriteMeal.fromJson(e as Map<String, dynamic>))
          .toList();
      if (favorites.isEmpty) favorites = List.of(defaultFavorites);
    }

    final histRaw = prefs.getString(_kHistory);
    if (histRaw != null && histRaw.isNotEmpty) {
      final list = (jsonDecode(histRaw) as List).cast<dynamic>();
      history = list
          .map((e) => OrderRecord.fromJson(e as Map<String, dynamic>))
          .toList();
    }

    final integRaw = prefs.getString(_kIntegrations);
    if (integRaw != null && integRaw.isNotEmpty) {
      final map = (jsonDecode(integRaw) as Map).cast<String, dynamic>();
      integrations = map.map((k, v) => MapEntry(k, v == true));
    }

    await _tts.setSpeechRate(0.45);
    await _tts.setPitch(1.0);

    hydrated = true;
    notifyListeners();
  }

  Future<void> _persistFavorites() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
        _kFavorites, jsonEncode(favorites.map((e) => e.toJson()).toList()));
  }

  Future<void> _persistHistory() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
        _kHistory, jsonEncode(history.map((e) => e.toJson()).toList()));
  }

  Future<void> _persistIntegrations() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kIntegrations, jsonEncode(integrations));
  }

  Future<void> completeOnboarding({required String name, String contact = ''}) async {
    this.name = name.trim();
    emergencyContact = contact.trim();
    hasOnboarded = true;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kOnboarded, true);
    await prefs.setString(_kName, this.name);
    await prefs.setString(_kContact, emergencyContact);
    await _persistFavorites();
    await _persistIntegrations();
    notifyListeners();
  }

  Future<void> updateProfile({required String name, required String contact}) async {
    this.name = name.trim();
    emergencyContact = contact.trim();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kName, this.name);
    await prefs.setString(_kContact, emergencyContact);
    notifyListeners();
  }

  Future<void> setFavoriteMeal(FavoriteMeal item) async {
    favorites.removeWhere((f) => f.id == item.id);
    favorites.insert(0, item);
    await _persistFavorites();
    notifyListeners();
  }

  Future<void> toggleIntegration(String key) async {
    integrations[key] = !(integrations[key] ?? false);
    await _persistIntegrations();
    notifyListeners();
  }

  Future<void> clearHistory() async {
    history = [];
    await _persistHistory();
    notifyListeners();
  }

  Future<void> resetAll() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kOnboarded);
    await prefs.remove(_kName);
    await prefs.remove(_kContact);
    await prefs.remove(_kFavorites);
    await prefs.remove(_kHistory);
    await prefs.remove(_kIntegrations);
    hasOnboarded = false;
    name = '';
    emergencyContact = '';
    favorites = List.of(defaultFavorites);
    history = [];
    integrations = {'chowdeck': true, 'uber': false, 'whatsapp': true};
    pendingOrder = null;
    activeOrder = null;
    lastTranscript = '';
    lastResponse = '';
    notifyListeners();
  }

  Future<void> speak(String text) async {
    if (text.isEmpty) return;
    try {
      await _tts.stop();
      await _tts.speak(text);
    } catch (_) {
      // TTS may be unavailable on some emulators.
    }
  }

  /// Returns a navigation target (route name) or null.
  Future<String?> handleTranscript(String transcript) async {
    final text = transcript.trim();
    if (text.isEmpty) return null;
    lastTranscript = text;
    isProcessing = true;
    notifyListeners();

    final intent = IntentService.parse(text);
    String response = intent.reply;
    String? nav;

    try {
      switch (intent.type) {
        case 'ORDER_FAVOURITE_FOOD':
          if (favorites.isEmpty) {
            response = "You don't have a favourite meal saved yet. Add one in your favourites.";
            nav = '/favorites';
          } else if (!(integrations['chowdeck'] ?? false)) {
            response = 'Chowdeck is not connected. Please connect it in settings first.';
            nav = '/settings';
          } else {
            final fav = favorites.first;
            pendingOrder = PendingOrder(item: fav, service: 'Chowdeck');
            response =
                'I found your favourite, ${fav.name} from ${fav.restaurant}. Should I place the order on Chowdeck?';
            nav = '/confirm-order';
          }
          break;
        case 'ORDER_FOOD':
          nav = '/favorites';
          response = intent.entities['service'] != null
              ? 'Which meal would you like to order from ${intent.entities['service']}? Pick a favourite below.'
              : 'Which meal would you like to order? Pick one of your favourites below.';
          break;
        case 'SHOW_HISTORY':
          nav = '/history';
          break;
        case 'SHOW_FAVOURITES':
          nav = '/favorites';
          break;
        case 'EMERGENCY_CONTACT':
          if (emergencyContact.isNotEmpty) {
            response =
                'Your emergency contact is $emergencyContact. Use your phone dialer to call them now.';
          } else {
            response = 'You have not set an emergency contact yet. Add one in settings.';
          }
          nav = '/settings';
          break;
        default:
          break;
      }
    } finally {
      lastResponse = response;
      isProcessing = false;
      notifyListeners();
      await speak(response);
    }

    return nav;
  }

  Future<PlaceOrderResult> confirmPendingOrder() async {
    final pending = pendingOrder;
    if (pending == null) {
      return const PlaceOrderResult(ok: false, message: 'No pending order.');
    }
    isProcessing = true;
    notifyListeners();
    try {
      final result = await OrderService.placeOrder(
        item: pending.item,
        service: pending.service,
        address: 'Home',
      );
      if (result.ok && result.order != null) {
        activeOrder = result.order;
        history.insert(0, result.order!);
        if (history.length > 20) history = history.sublist(0, 20);
        await _persistHistory();
        pendingOrder = null;
        final msg =
            'Done. Your ${result.order!.itemName} order was placed on ${result.order!.service}. Delivery in ${result.order!.eta}.';
        lastResponse = msg;
        notifyListeners();
        await speak(msg);
      } else {
        lastResponse = result.message ?? 'Sorry, I could not place the order.';
        notifyListeners();
        await speak(lastResponse);
      }
      return result;
    } finally {
      isProcessing = false;
      notifyListeners();
    }
  }

  void cancelPendingOrder() {
    pendingOrder = null;
    lastResponse = 'Okay, I cancelled that order.';
    notifyListeners();
    speak(lastResponse);
  }

  void setPending(FavoriteMeal item, {String service = 'Chowdeck'}) {
    pendingOrder = PendingOrder(item: item, service: service);
    notifyListeners();
  }
}
