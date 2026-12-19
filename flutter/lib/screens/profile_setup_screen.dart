import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_state.dart';
import '../theme/app_theme.dart';

class ProfileSetupScreen extends StatefulWidget {
  const ProfileSetupScreen({super.key});
  @override
  State<ProfileSetupScreen> createState() => _ProfileSetupScreenState();
}

class _ProfileSetupScreenState extends State<ProfileSetupScreen> {
  final _name = TextEditingController();
  final _contact = TextEditingController();
  bool _saving = false;

  @override
  void dispose() {
    _name.dispose();
    _contact.dispose();
    super.dispose();
  }

  Future<void> _finish() async {
    final name = _name.text.trim();
    if (name.length < 2) return;
    setState(() => _saving = true);
    await context.read<AppState>().completeOnboarding(name: name, contact: _contact.text.trim());
    if (!mounted) return;
    Navigator.of(context).pushNamedAndRemoveUntil('/home', (r) => false);
  }

  @override
  Widget build(BuildContext context) {
    final canContinue = _name.text.trim().length >= 2;
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 12),
              const Text('Step 2 of 2', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              const Text('Make Voce yours', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800, color: AppColors.text)),
              const SizedBox(height: 12),
              const Text('Tell Voce what to call you. This helps personalize responses and orders.',
                  style: TextStyle(fontSize: 16, color: AppColors.textMuted, height: 1.5)),
              const SizedBox(height: 24),
              const Text('Your name', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text)),
              const SizedBox(height: 8),
              TextField(
                controller: _name,
                decoration: const InputDecoration(hintText: 'e.g. Ada'),
                textCapitalization: TextCapitalization.words,
                onChanged: (_) => setState(() {}),
              ),
              const SizedBox(height: 16),
              const Text('Emergency contact (optional)',
                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text)),
              const SizedBox(height: 8),
              TextField(
                controller: _contact,
                decoration: const InputDecoration(hintText: 'Name or phone number'),
              ),
              const SizedBox(height: 8),
              const Text('You can say "Voce, help me call my emergency contact" anytime.',
                  style: TextStyle(fontSize: 13, color: AppColors.textMuted, height: 1.4)),
              const SizedBox(height: 24),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(color: AppColors.primaryLight, borderRadius: BorderRadius.circular(14)),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Your default favourite (you can change later)',
                        style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryDark)),
                    SizedBox(height: 6),
                    Text('🍲 Jollof Rice & Chicken — The Place (Chowdeck)', style: TextStyle(fontSize: 14, color: AppColors.text)),
                  ],
                ),
              ),
              const SizedBox(height: 28),
              ElevatedButton(
                onPressed: (canContinue && !_saving) ? _finish : null,
                child: _saving
                    ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                    : const Text('Finish setup'),
              ),
              const SizedBox(height: 12),
              const Text(
                'By continuing, you agree to use Voce for personal assistance.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12, color: AppColors.textMuted, height: 1.4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
