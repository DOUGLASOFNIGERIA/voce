class FavoriteMeal {
  final String id;
  final String name;
  final String restaurant;
  final String service;
  final int price;
  final String eta;

  const FavoriteMeal({
    required this.id,
    required this.name,
    required this.restaurant,
    required this.service,
    required this.price,
    required this.eta,
  });

  factory FavoriteMeal.fromJson(Map<String, dynamic> json) => FavoriteMeal(
        id: json['id'] as String,
        name: json['name'] as String,
        restaurant: json['restaurant'] as String,
        service: json['service'] as String,
        price: (json['price'] as num).toInt(),
        eta: json['eta'] as String? ?? '25-35 min',
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'restaurant': restaurant,
        'service': service,
        'price': price,
        'eta': eta,
      };
}

class OrderRecord {
  final String id;
  final String itemName;
  final String restaurant;
  final String service;
  final int price;
  final String eta;
  final String address;
  final String status;
  final DateTime placedAt;

  const OrderRecord({
    required this.id,
    required this.itemName,
    required this.restaurant,
    required this.service,
    required this.price,
    required this.eta,
    required this.address,
    required this.status,
    required this.placedAt,
  });

  factory OrderRecord.fromJson(Map<String, dynamic> json) => OrderRecord(
        id: json['id'] as String,
        itemName: json['itemName'] as String,
        restaurant: json['restaurant'] as String,
        service: json['service'] as String,
        price: (json['price'] as num).toInt(),
        eta: json['eta'] as String? ?? '',
        address: json['address'] as String? ?? 'Home',
        status: json['status'] as String? ?? 'confirmed',
        placedAt: DateTime.parse(json['placedAt'] as String),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'itemName': itemName,
        'restaurant': restaurant,
        'service': service,
        'price': price,
        'eta': eta,
        'address': address,
        'status': status,
        'placedAt': placedAt.toIso8601String(),
      };
}

class IntentResult {
  final String type;
  final double confidence;
  final String raw;
  final String reply;
  final Map<String, dynamic> entities;

  const IntentResult({
    required this.type,
    required this.confidence,
    required this.raw,
    required this.reply,
    this.entities = const {},
  });
}
