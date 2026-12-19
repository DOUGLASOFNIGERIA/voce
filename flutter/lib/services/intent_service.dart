import '../models/models.dart';

const String kWakeWord = 'voce';

const defaultFavorites = <FavoriteMeal>[
  FavoriteMeal(
    id: 'fav_1',
    name: 'Jollof Rice & Chicken',
    restaurant: 'The Place',
    service: 'Chowdeck',
    price: 4500,
    eta: '25-35 min',
  ),
  FavoriteMeal(
    id: 'fav_2',
    name: 'Chicken Sharwama',
    restaurant: 'Shawarma & Co',
    service: 'Chowdeck',
    price: 3000,
    eta: '20-30 min',
  ),
];

String _normalize(String text) {
  return text
      .toLowerCase()
      .replaceAll(RegExp(r'[^a-z0-9\s]'), ' ')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
}

class IntentService {
  static IntentResult parse(String rawText) {
    final text = _normalize(rawText);
    final hasWakeWord = text.contains(kWakeWord);
    final cleaned = text
        .replaceAll(RegExp('\\b$kWakeWord\\b'), ' ')
        .replaceAll(RegExp(r'\b(please|help me|i want to|can you|could you|for me)\b'), ' ')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();

    if (!hasWakeWord) {
      return IntentResult(
        type: 'NO_WAKE_WORD',
        confidence: 0.2,
        raw: rawText,
        reply: 'Tip: start with "$kWakeWord" so I know you\'re talking to me.',
      );
    }

    if (cleaned.isEmpty) {
      return IntentResult(
        type: 'GREETING',
        confidence: 0.9,
        raw: rawText,
        reply: "I'm here. What would you like me to do?",
      );
    }

    final wantsOrder = RegExp(r'\b(order|buy|get|deliver)\b').hasMatch(cleaned) &&
        RegExp(r'\b(food|meal|lunch|dinner|breakfast|eat)\b').hasMatch(cleaned);
    final wantsFavourite = RegExp(r'\b(favourite|favorite|usual|regular)\b').hasMatch(cleaned);
    final mentionsChowdeck = RegExp(r'\b(chowdeck)\b').hasMatch(cleaned);

    if (wantsOrder && (wantsFavourite || mentionsChowdeck)) {
      return IntentResult(
        type: 'ORDER_FAVOURITE_FOOD',
        confidence: 0.96,
        raw: rawText,
        reply: 'Got it. I can order your favourite meal from Chowdeck. Please confirm the order details.',
        entities: const {'service': 'Chowdeck', 'useFavourite': true},
      );
    }

    if (wantsOrder) {
      return IntentResult(
        type: 'ORDER_FOOD',
        confidence: 0.84,
        raw: rawText,
        reply: 'I can help with that. Which meal would you like to order?',
        entities: {'service': mentionsChowdeck ? 'Chowdeck' : null},
      );
    }

    if (RegExp(r'\b(last order|order history|what did i order|previous order)\b').hasMatch(cleaned)) {
      return IntentResult(
        type: 'SHOW_HISTORY',
        confidence: 0.93,
        raw: rawText,
        reply: 'Here is your recent order history.',
      );
    }

    if (RegExp(r'\b(show|list|what are|my)\b').hasMatch(cleaned) &&
        RegExp(r'\b(favourite|favorite|favourites|favorites)\b').hasMatch(cleaned)) {
      return IntentResult(
        type: 'SHOW_FAVOURITES',
        confidence: 0.94,
        raw: rawText,
        reply: 'Here are your saved favourites.',
      );
    }

    if (RegExp(r'\b(call|phone|dial)\b').hasMatch(cleaned) &&
        RegExp(r'\b(emergency|help|contact|someone)\b').hasMatch(cleaned)) {
      return IntentResult(
        type: 'EMERGENCY_CONTACT',
        confidence: 0.9,
        raw: rawText,
        reply: 'I can connect you to your emergency contact. Opening your contacts action now.',
      );
    }

    if (RegExp(r'\b(hello|hi|hey)\b').hasMatch(cleaned)) {
      return IntentResult(
        type: 'GREETING',
        confidence: 0.92,
        raw: rawText,
        reply: "Hello! Say a command like 'order my favourite food from Chowdeck'.",
      );
    }

    return IntentResult(
      type: 'UNKNOWN',
      confidence: 0.45,
      raw: rawText,
      reply: "I heard you, but I'm not sure how to help with that yet. Try asking me to order your favourite food from Chowdeck.",
    );
  }
}

