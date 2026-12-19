/**
 * orderService.js
 *
 * Mock fulfilment layer for the demo. It simulates placing an order with a
 * delivery partner (Chowdeck) and returns a tracked order record. In a
 * production build this would call the partner's authenticated API.
 */

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function makeOrderId() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `VC-${n}`;
}

export async function placeOrder({ item, service = 'Chowdeck', address }) {
  // Simulate network / partner processing time.
  await delay(1800);

  // Small built-in failure case to make the UI honest.
  if (!item) {
    return { ok: false, error: 'NO_ITEM', message: 'No favourite meal is configured yet.' };
  }

  const order = {
    id: makeOrderId(),
    itemName: item.name,
    restaurant: item.restaurant,
    service,
    price: item.price,
    eta: item.eta || '25-35 min',
    address: address || 'Home',
    status: 'confirmed',
    placedAt: new Date().toISOString(),
    timeline: [
      { label: 'Order received', at: new Date().toISOString(), done: true },
      { label: 'Restaurant confirmed', at: null, done: false },
      { label: 'Rider picked up', at: null, done: false },
      { label: 'Delivered', at: null, done: false },
    ],
  };

  return { ok: true, order };
}

export function formatNaira(amount) {
  const n = Number(amount) || 0;
  return `NGN ${n.toLocaleString('en-NG')}`;
}
