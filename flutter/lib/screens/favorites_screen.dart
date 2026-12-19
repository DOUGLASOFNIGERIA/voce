import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_state.dart';
import '../services/order_service.dart';
import '../theme/app_theme.dart';

class FavoritesScreen extends StatelessWidget {
  const FavoritesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final favorites = app.favorites;

    return Scaffold(
      appBar: AppBar(title: const Text('Favourites')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text('Voce uses your top favourite when you say "order my favourite food".',
              style: TextStyle(fontSize: 14, color: AppColors.textMuted, height: 1.4)),
          const SizedBox(height: 16),
          ...List.generate(favorites.length, (index) {
            final item = favorites[index];
            final isDefault = index == 0;
            return Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.08), blurRadius: 12, offset: const Offset(0, 4))],
              ),
              child: Column(
                children: [
                  Row(
                    children: [
                      Container(
                        width: 52,
                        height: 52,
                        decoration: BoxDecoration(color: AppColors.primaryLight, borderRadius: BorderRadius.circular(16)),
                        alignment: Alignment.center,
                        child: const Text('🍲', style: TextStyle(fontSize: 24)),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Row(children: [
                            Flexible(
                              child: Text(item.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.text)),
                            ),
                            if (isDefault) ...[
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(color: const Color(0xFFDCFCE7), borderRadius: BorderRadius.circular(999)),
                                child: const Text('Default', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: Color(0xFF166534))),
                              ),
                            ],
                          ]),
                          const SizedBox(height: 3),
                          Text('${item.restaurant} · ${item.service}', style: const TextStyle(fontSize: 13, color: AppColors.textMuted)),
                          const SizedBox(height: 4),
                          Text('${OrderService.formatNaira(item.price)} · ${item.eta}',
                              style: const TextStyle(fontSize: 13, color: AppColors.primaryDark, fontWeight: FontWeight.w600)),
                        ]),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      if (!isDefault)
                        OutlinedButton(
                          onPressed: () async {
                            await context.read<AppState>().setFavoriteMeal(item);
                            if (context.mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('${item.name} is now your default favourite.')));
                            }
                          },
                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 40), padding: const EdgeInsets.symmetric(horizontal: 14)),
                          child: const Text('Set as default', style: TextStyle(fontSize: 13)),
                        ),
                      if (!isDefault) const SizedBox(width: 8),
                      ElevatedButton(
                        onPressed: () {
                          context.read<AppState>().setPending(item, service: 'Chowdeck');
                          Navigator.of(context).pushNamed('/confirm-order');
                        },
                        style: ElevatedButton.styleFrom(minimumSize: const Size(0, 40), padding: const EdgeInsets.symmetric(horizontal: 14)),
                        child: const Text('Order now', style: TextStyle(fontSize: 13)),
                      ),
                    ],
                  ),
                ],
              ),
            );
          }),
          if (favorites.isEmpty)
            const Padding(
              padding: EdgeInsets.only(top: 40),
              child: Center(child: Text('No favourites saved yet.', style: TextStyle(color: AppColors.textMuted))),
            ),
        ],
      ),
    );
  }
}
