import 'dart:math';
import '../models/models.dart';

class PlaceOrderResult {
  final bool ok;
  final OrderRecord? order;
  final String? message;
  const PlaceOrderResult({required this.ok, this.order, this.message});
}

class OrderService {
  static Future<PlaceOrderResult> placeOrder({
    required FavoriteMeal item,
    String service = 'Chowdeck',
    String address = 'Home',
  }) async {
    // Simulate network / partner processing time.
    await Future<void>.delayed(const Duration(milliseconds: 1800));

    final id = 'VC-${100000 + Random().nextInt(900000)}';
    final order = OrderRecord(
      id: id,
      itemName: item.name,
      restaurant: item.restaurant,
      service: service,
      price: item.price,
      eta: item.eta,
      address: address,
      status: 'confirmed',
      placedAt: DateTime.now(),
    );
    return PlaceOrderResult(ok: true, order: order);
  }

  static String formatNaira(int amount) {
    final s = amount.toString();
    final buf = StringBuffer();
    for (int i = 0; i < s.length; i++) {
      final posFromEnd = s.length - i;
      buf.write(s[i]);
      if (posFromEnd > 1 && posFromEnd % 3 == 1) buf.write(',');
    }
    return 'NGN $buf';
  }
}
