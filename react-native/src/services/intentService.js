import { WAKE_WORD } from '../utils/constants';

const normalize = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function parseCommand(rawText) {
  const text = normalize(rawText);
  const hasWakeWord = text.includes(WAKE_WORD);

  // Strip the wake word and filler so we can read the intent.
  const cleaned = text
    .replace(new RegExp(`\\b${WAKE_WORD}\\b`, 'g'), ' ')
    .replace(/\b(please|help me|i want to|can you|could you|for me)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!hasWakeWord) {
    return {
      type: 'NO_WAKE_WORD',
      confidence: 0.2,
      raw: rawText,
      reply: `Tip: start with "${WAKE_WORD}" so I know you're talking to me.`,
    };
  }

  if (!cleaned) {
    return {
      type: 'GREETING',
      confidence: 0.9,
      raw: rawText,
      reply: "I'm here. What would you like me to do?",
    };
  }

  const wantsOrder =
    /\b(order|buy|get|deliver)\b/.test(cleaned) && /\b(food|meal|lunch|dinner|breakfast|eat)\b/.test(cleaned);
  const wantsFavourite = /\b(favourite|favorite|usual|regular)\b/.test(cleaned);
  const mentionsChowdeck = /\b(chowdeck)\b/.test(cleaned);

  if (wantsOrder && (wantsFavourite || mentionsChowdeck)) {
    return {
      type: 'ORDER_FAVOURITE_FOOD',
      confidence: 0.96,
      raw: rawText,
      entities: {
        service: mentionsChowdeck ? 'Chowdeck' : 'Chowdeck',
        useFavourite: true,
      },
      reply: 'Got it. I can order your favourite meal from Chowdeck. Please confirm the order details.',
    };
  }

  if (wantsOrder) {
    return {
      type: 'ORDER_FOOD',
      confidence: 0.84,
      raw: rawText,
      entities: { service: mentionsChowdeck ? 'Chowdeck' : null },
      reply: 'I can help with that. Which meal would you like to order?',
    };
  }

  if (/\b(last order|order history|what did i order|previous order)\b/.test(cleaned)) {
    return {
      type: 'SHOW_HISTORY',
      confidence: 0.93,
      raw: rawText,
      reply: 'Here is your recent order history.',
    };
  }

  if (/\b(show|list|what are|my)\b/.test(cleaned) && /\b(favourite|favorite|favourites|favorites)\b/.test(cleaned)) {
    return {
      type: 'SHOW_FAVOURITES',
      confidence: 0.94,
      raw: rawText,
      reply: 'Here are your saved favourites.',
    };
  }

  if (/\b(call|phone|dial)\b/.test(cleaned) && /\b(emergency|help|contact|someone)\b/.test(cleaned)) {
    return {
      type: 'EMERGENCY_CONTACT',
      confidence: 0.9,
      raw: rawText,
      reply: 'I can connect you to your emergency contact. Opening your contacts action now.',
    };
  }

  if (/\b(hello|hi|hey)\b/.test(cleaned)) {
    return {
      type: 'GREETING',
      confidence: 0.92,
      raw: rawText,
      reply: "Hello! Say a command like 'order my favourite food from Chowdeck'.",
    };
  }

  return {
    type: 'UNKNOWN',
    confidence: 0.45,
    raw: rawText,
    reply: "I heard you, but I'm not sure how to help with that yet. Try asking me to order your favourite food from Chowdeck.",
  };
}

export function exampleForDisplay() {
  return "Voce, help me order my favourite food from Chowdeck";
}
