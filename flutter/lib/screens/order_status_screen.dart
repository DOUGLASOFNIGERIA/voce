import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_state.dart';
import '../services/order_service.dart';
import '../theme/app_theme.dart';

class OrderStatusScreen extends StatelessWidget {
  const OrderStatusScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final order = app.activeOrder;

    return Scaffold(
      appBar: AppBar(title: const Text('Order status')),
      body: order == null
          ? Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('No active order', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: AppColors.text)),
                  const SizedBox(height: 8),
                  const Text('When you place an order with Voce, its status will appear here.',
                      style: TextStyle(fontSize: 16, color: AppColors.textMuted)),
                  const SizedBox(height: 20),
                  ElevatedButton(onPressed: () => Navigator.of(context).popUntil((r) => r.isFirst), child: const Text('Go home')),
                ],
              ),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  const SizedBox(height: 8),
                  Container(
                    width: 72,
                    height: 72,
                    decoration: const BoxDecoration(color: Color(0xFFDCFCE7), shape: BoxShape.circle),
                    alignment: Alignment.center,
                    child: const Text('✓', style: TextStyle(fontSize: 34, color: Color(0xFF16A34A), fontWeight: FontWeight.w800)),
                  ),
                  const SizedBox(height: 14),
                  const Text('Order placed!', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800, color: AppColors.text)),
                  const SizedBox(height: 8),
                  Text('Your ${order.itemName} is being handled by ${order.service}.',
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 16, color: AppColors.textMuted, height: 1.5)),
                  const SizedBox(height: 20),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20),
                      boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.08), blurRadius: 12, offset: const Offset(0, 4))],
                    ),
                    child: Column(children: [
                      _row('Order ID', order.id),
                      _row('Item', order.itemName),
                      _row('Restaurant', order.restaurant),
                      _row('Service', order.service),
                      _row('Total', OrderService.formatNaira(order.price), bold: true),
                      _row('Estimated delivery', order.eta),
                    ]),
                  ),
                  const SizedBox(height: 24),
                  const Align(
                    alignment: Alignment.centerLeft,
                    child: Text('Tracking', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.text)),
                  ),
                  const SizedBox(height: 10),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20),
                      boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.08), blurRadius: 12, offset: const Offset(0, 4))],
                    ),
                    child: Column(
                      children: [
                        _step('Order received', true, 0, false),
                        _step('Restaurant confirmed', false, 1, false),
                        _step('Rider picked up', false, 2, false),
                        _step('Delivered', false, 3, true),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.surfaceAlt,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: const Text(
                      'Demo tracking: in a real integration, Voce would poll Chowdeck for live updates and notify you.',
                      style: TextStyle(fontSize: 13, color: AppColors.textMuted, height: 1.45),
                    ),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(onPressed: () => Navigator.of(context).popUntil((r) => r.isFirst), child: const Text('Back to home')),
                  const SizedBox(height: 10),
                  OutlinedButton(
                    onPressed: () => Navigator.of(context).pushNamed('/history'),
                    child: const Text('View order history'),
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
            child: Text(value,
                textAlign: TextAlign.right,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: bold ? FontWeight.w800 : FontWeight.w600,
                  color: bold ? AppColors.primaryDark : AppColors.text,
                )),
          ),
        ],
      ),
    );
  }

  Widget _step(String label, bool done, int index, bool isLast) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 36,
          child: Column(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(
                  color: done ? AppColors.primary : const Color(0xFFE5E7EB),
                  shape: BoxShape.circle,
                ),
                alignment: Alignment.center,
                child: Text(done ? '✓' : '${index + 1}',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: done ? Colors.white : const Color(0xFF6B7280))),
              ),
              if (!isLast)
                Container(width: 2, height: 28, margin: const EdgeInsets.symmetric(vertical: 4), color: done ? AppColors.primaryLight : const Color(0xFFE5E7EB)),
            ],
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(label, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: done ? AppColors.text : AppColors.textMuted)),
              const SizedBox(height: 2),
              Text(done ? 'Completed' : 'Pending', style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
            ]),
          ),
        ),
      ],
    );
  }
}
