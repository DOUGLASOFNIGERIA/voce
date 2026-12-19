import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';
import '../theme/app_theme.dart';

class PermissionsScreen extends StatefulWidget {
  const PermissionsScreen({super.key});
  @override
  State<PermissionsScreen> createState() => _PermissionsScreenState();
}

class _PermissionsScreenState extends State<PermissionsScreen> {
  bool _micGranted = false;
  bool _requesting = false;

  Future<void> _requestMic() async {
    setState(() => _requesting = true);
    try {
      final status = await Permission.microphone.request();
      setState(() => _micGranted = status.isGranted || status.isLimited);
      if (!status.isGranted && !status.isLimited) {
        // Allow continue anyway; user can type commands.
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Microphone not granted. You can still type commands.')),
          );
        }
      }
    } finally {
      if (mounted) setState(() => _requesting = false);
    }
  }

  void _continue() {
    Navigator.of(context).pushReplacementNamed('/profile-setup');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 12),
              const Text('Step 1 of 2', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              const Text('Allow microphone access',
                  style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800, color: AppColors.text, height: 1.2)),
              const SizedBox(height: 12),
              const Text(
                'Voce needs to hear you to help you. Your voice is used to understand your commands. You can still type commands if you prefer.',
                style: TextStyle(fontSize: 16, color: AppColors.textMuted, height: 1.5),
              ),
              const SizedBox(height: 28),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.08), blurRadius: 12, offset: const Offset(0, 4))],
                ),
                child: Row(
                  children: [
                    Container(
                      width: 52,
                      height: 52,
                      decoration: BoxDecoration(color: AppColors.primaryLight, borderRadius: BorderRadius.circular(16)),
                      alignment: Alignment.center,
                      child: const Text('🎤', style: TextStyle(fontSize: 26)),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Microphone & speech', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.text)),
                          const SizedBox(height: 4),
                          Text(
                            _micGranted ? 'Permission granted. You are ready to go.' : 'Required to listen to your "Voce" commands.',
                            style: const TextStyle(fontSize: 13, color: AppColors.textMuted, height: 1.4),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: _micGranted ? const Color(0xFFDCFCE7) : const Color(0xFFFEE2E2),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(_micGranted ? 'ON' : 'OFF',
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: AppColors.text)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFFFFBEB),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: const Color(0xFFFDE68A)),
                ),
                child: const Text.rich(
                  TextSpan(
                    style: TextStyle(color: Color(0xFF92400E), fontSize: 14, height: 1.4),
                    children: [
                      TextSpan(text: 'Try saying: '),
                      TextSpan(
                        text: '"Voce, help me order my favourite food from Chowdeck."',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ],
                  ),
                ),
              ),
              const Spacer(),
              if (!_micGranted)
                ElevatedButton(
                  onPressed: _requesting ? null : _requestMic,
                  child: _requesting
                      ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                      : const Text('Allow microphone'),
                )
              else
                ElevatedButton(onPressed: _continue, child: const Text('Continue')),
              const SizedBox(height: 8),
              Center(
                child: TextButton(
                  onPressed: _continue,
                  child: const Text('Continue without voice', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
