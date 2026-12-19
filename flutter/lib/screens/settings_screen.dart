import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_state.dart';
import '../theme/app_theme.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});
  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late TextEditingController _name;
  late TextEditingController _contact;

  @override
  void initState() {
    super.initState();
    final app = context.read<AppState>();
    _name = TextEditingController(text: app.name);
    _contact = TextEditingController(text: app.emergencyContact);
  }

  @override
  void dispose() {
    _name.dispose();
    _contact.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          _sectionTitle('Profile'),
          _card(children: [
            const Text('Name', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.text)),
            const SizedBox(height: 6),
            TextField(controller: _name, decoration: const InputDecoration(hintText: 'Your name')),
            const SizedBox(height: 14),
            const Text('Emergency contact', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.text)),
            const SizedBox(height: 6),
            TextField(controller: _contact, decoration: const InputDecoration(hintText: 'Name or phone number')),
            const SizedBox(height: 14),
            ElevatedButton(
              onPressed: () async {
                await context.read<AppState>().updateProfile(name: _name.text, contact: _contact.text);
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Profile updated.')));
                }
              },
              child: const Text('Save profile'),
            ),
          ]),

          _sectionTitle('Connected services'),
          _card(children: [
            _integrationTile(context, 'chowdeck', 'Chowdeck', 'Food delivery', app.integrations['chowdeck'] ?? false),
            const Divider(height: 1, color: AppColors.border),
            _integrationTile(context, 'uber', 'Uber', 'Rides', app.integrations['uber'] ?? false),
            const Divider(height: 1, color: AppColors.border),
            _integrationTile(context, 'whatsapp', 'WhatsApp', 'Messaging', app.integrations['whatsapp'] ?? false),
            const SizedBox(height: 12),
            const Text('Chowdeck must be connected for food ordering commands. (Demo: toggles are local only.)',
                style: TextStyle(fontSize: 12, color: AppColors.textMuted, height: 1.4)),
          ]),

          _sectionTitle('About Voce'),
          _card(children: const [
            Text('Voce is a voice-first assistant that helps you get things done hands-free. Say "Voce" followed by your request.',
                style: TextStyle(fontSize: 14, color: AppColors.textMuted, height: 1.5)),
            SizedBox(height: 8),
            Text('Version 1.0.0 (demo)', style: TextStyle(fontSize: 14, color: AppColors.textMuted)),
          ]),

          _sectionTitle('Data'),
          _card(children: [
            OutlinedButton(
              onPressed: () async {
                final ok = await _confirm(context, 'Clear history', 'Remove all order history?');
                if (ok && context.mounted) {
                  await context.read<AppState>().clearHistory();
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('History cleared.')));
                  }
                }
              },
              child: const Text('Clear order history'),
            ),
            const SizedBox(height: 10),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.danger),
              onPressed: () async {
                final ok = await _confirm(context, 'Reset Voce', 'This will erase your profile, favourites, and history and return to onboarding.');
                if (ok && context.mounted) {
                  await context.read<AppState>().resetAll();
                  if (context.mounted) {
                    Navigator.of(context).pushNamedAndRemoveUntil('/onboarding', (r) => false);
                  }
                }
              },
              child: const Text('Reset Voce (erase all data)'),
            ),
          ]),
        ],
      ),
    );
  }

  Widget _sectionTitle(String title) => Padding(
        padding: const EdgeInsets.only(top: 10, bottom: 8),
        child: Text(title.toUpperCase(),
            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textMuted, letterSpacing: 0.6)),
      );

  Widget _card({required List<Widget> children}) => Container(
        width: double.infinity,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.06), blurRadius: 10, offset: const Offset(0, 4))],
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: children),
      );

  Widget _integrationTile(BuildContext context, String key, String label, String note, bool value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(label, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.text)),
              const SizedBox(height: 2),
              Text(note, style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
            ]),
          ),
          Switch(
            value: value,
            activeColor: AppColors.primary,
            onChanged: (_) => context.read<AppState>().toggleIntegration(key),
          ),
        ],
      ),
    );
  }

  Future<bool> _confirm(BuildContext context, String title, String message) async {
    final res = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(title),
        content: Text(message),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Yes')),
        ],
      ),
    );
    return res == true;
  }
}
