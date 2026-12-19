import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_state.dart';
import '../services/order_service.dart';
import '../theme/app_theme.dart';

class ConfirmOrderScreen extends StatelessWidget {
  const ConfirmOrderScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final pending = app.pendingOrder;

    return Scaffold(
      appBar: AppBar(title: const Text('Confirm order')),
      body: pending == null
          ? Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('No pending order', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: AppColors.text)),
                  const SizedBox(height: 8),
                  const Text('Go back home and ask Voce to order your favourite food.',
                      style: TextStyle(fontSize: 16, color: AppColors.textMuted)),
                  const SizedBox(height: 20),
                  ElevatedButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Go home')),
                ],
              ),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Confirm your order', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  const Text('Does this look right?',
                      style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800, color: AppColors.text)),
                  const SizedBox(height: 8),
                  Text('Voce will place this order for you on ${pending.service}.',
                      style: const TextStyle(fontSize: 16, color: AppColors.textMuted, height: 1.5)),
                  const SizedBox(height: 20),
                  Container(
                    padding: const EdgeInsets.all(20),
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
                              width: 60,
                              height: 60,
                              decoration: BoxDecoration(color: AppColors.primaryLight, borderRadius: BorderRadius.circular(18)),
                              alignment: Alignment.center,
                              child: const Text('🍲', style: TextStyle(fontSize: 30)),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                Text(pending.item.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.text)),
                                const SizedBox(height: 4),
                                Text(pending.item.restaurant, style: const TextStyle(fontSize: 14, color: AppColors.textMuted)),
                              ]),
                            ),
                          ],
                        ),
                        const Divider(height: 28, color: AppColors.border),
                        _row('Service', pending.service),
                        _row('Delivery to', 'Home'),
                        _row('Estimated time', pending.item.eta),
                        _row('Total', OrderService.formatNaira(pending.item.price), bold: true),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFFBEB),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFFDE68A)),
                    ),
                    child: const Text(
                      'This is a demo flow: no real payment is taken and no real delivery is dispatched. In production, this step would connect to your Chowdeck account securely.',
                      style: TextStyle(color: Color(0xFF92400E), fontSize: 13, height: 1.45),
                    ),
                  ),
                  const SizedBox(height: 24),
                  ElevatedButton(
                    onPressed: app.isProcessing
                        ? null
                        : () async {
                            final result = await context.read<AppState>().confirmPendingOrder();
                            if (!context.mounted) return;
                            if (result.ok) {
                              Navigator.of(context).pushReplacementNamed('/order-status');
                            }
                          },
                    child: app.isProcessing
                        ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                        : const Text('Place order'),
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton(
                    onPressed: app.isProcessing
                        ? null
                        : () {
                            context.read<AppState>().cancelPendingOrder();
                            Navigator.of(context).pop();
                          },
                    child: const Text('Cancel'),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _row(String label, String value, {bool bold = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 14, color: AppColors.textMuted)),
          const SizedBox(width: 12),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: TextStyle(
                fontSize: bold ? 16 : 14,
                fontWeight: bold ? FontWeight.w800 : FontWeight.w600,
                color: bold ? AppColors.primaryDark : AppColors.text,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
