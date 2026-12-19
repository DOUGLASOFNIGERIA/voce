import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;
import '../providers/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/order_card.dart';

const _quickSuggestions = [
  'Voce, help me order my favourite food from Chowdeck',
  'Voce, what did I order last?',
  'Voce, show my favourite meals',
  'Voce, help me call my emergency contact',
];

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with SingleTickerProviderStateMixin {
  final stt.SpeechToText _speech = stt.SpeechToText();
  final TextEditingController _textCtrl = TextEditingController();
  bool _listening = false;
  bool _speechAvailable = false;
  String _liveText = '';
  String _voiceError = '';
  late final AnimationController _pulse;

  @override
  void initState() {
    super.initState();
    _pulse = AnimationController(vsync: this, duration: const Duration(milliseconds: 700), lowerBound: 1.0, upperBound: 1.15);
    _initSpeech();
  }

  Future<void> _initSpeech() async {
    try {
      _speechAvailable = await _speech.initialize(
        onStatus: (status) {
          if (status == 'done' || status == 'notListening') {
            if (mounted) setState(() => _listening = false);
          }
        },
        onError: (err) {
          if (mounted) {
            setState(() {
              _listening = false;
              // ignore common "no match" noise
              if (!err.errorMsg.toLowerCase().contains('no match')) {
                _voiceError = 'Could not hear clearly. Try again or type your command.';
              }
            });
          }
        },
      );
      if (mounted) setState(() {});
    } catch (_) {
      _speechAvailable = false;
    }
  }

  @override
  void dispose() {
    _pulse.dispose();
    _textCtrl.dispose();
    _speech.stop();
    super.dispose();
  }

  Future<void> _runCommand(String text) async {
    final nav = await context.read<AppState>().handleTranscript(text);
    if (!mounted || nav == null) return;
    // Slight delay so the response is visible.
    await Future<void>.delayed(const Duration(milliseconds: 350));
    if (!mounted) return;
    Navigator.of(context).pushNamed(nav);
  }

  Future<void> _toggleListen() async {
    setState(() => _voiceError = '');
    if (_listening) {
      await _speech.stop();
      setState(() => _listening = false);
      _pulse.stop();
      _pulse.reset();
      final text = _liveText.trim();
      if (text.isNotEmpty) {
        final t = text;
        setState(() => _liveText = '');
        await _runCommand(t);
      }
      return;
    }

    if (!_speechAvailable) {
      _speechAvailable = await _speech.initialize();
    }
    if (!_speechAvailable) {
      setState(() => _voiceError = 'Voice recognition is not available here. You can type your command below.');
      return;
    }

    setState(() {
      _liveText = '';
      _listening = true;
    });
    _pulse.repeat(reverse: true);
    await _speech.listen(
      onResult: (result) {
        setState(() => _liveText = result.recognizedWords);
      },
      listenFor: const Duration(seconds: 20),
      pauseFor: const Duration(seconds: 4),
      localeId: 'en_US',
      listenOptions: stt.SpeechListenOptions(partialResults: true, cancelOnError: true),
    );
  }

  Future<void> _submitTyped() async {
    final t = _textCtrl.text.trim();
    if (t.isEmpty) return;
    _textCtrl.clear();
    await _runCommand(t);
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final name = app.name.trim().isEmpty ? '' : ', ${app.name.trim().split(' ').first}';

    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Hello$name 👋', style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: AppColors.text)),
                        const SizedBox(height: 4),
                        const Text('What can Voce do for you?', style: TextStyle(fontSize: 15, color: AppColors.textMuted)),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(color: AppColors.primaryLight, borderRadius: BorderRadius.circular(999)),
                    child: const Text('voce', style: TextStyle(color: AppColors.primaryDark, fontWeight: FontWeight.w800)),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.08), blurRadius: 12, offset: const Offset(0, 4))],
                ),
                child: Column(
                  children: [
                    Text(
                      _listening ? 'Listening...' : (app.isProcessing ? 'Working on it...' : 'Tap to speak'),
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.text),
                    ),
                    const SizedBox(height: 20),
                    ScaleTransition(
                      scale: _listening ? _pulse : const AlwaysStoppedAnimation(1.0),
                      child: GestureDetector(
                        onTap: app.isProcessing ? null : _toggleListen,
                        child: Container(
                          width: 110,
                          height: 110,
                          decoration: BoxDecoration(
                            color: _listening ? const Color(0xFFDC2626) : AppColors.primary,
                            shape: BoxShape.circle,
                            boxShadow: [BoxShadow(color: AppColors.primary.withOpacity(0.35), blurRadius: 16, offset: const Offset(0, 8))],
                          ),
                          alignment: Alignment.center,
                          child: Text(_listening ? '■' : '🎙️', style: const TextStyle(fontSize: 40, color: Colors.white)),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      _listening ? 'Tap again when you are done speaking' : 'Say "Voce..." followed by your request',
                      style: const TextStyle(fontSize: 13, color: AppColors.textMuted),
                      textAlign: TextAlign.center,
                    ),
                    if (_liveText.isNotEmpty) ...[
                      const SizedBox(height: 14),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(color: AppColors.surfaceAlt, borderRadius: BorderRadius.circular(14)),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          const Text('Hearing:', style: TextStyle(fontSize: 12, color: AppColors.textMuted, fontWeight: FontWeight.w600)),
                          const SizedBox(height: 4),
                          Text('"$_liveText"', style: const TextStyle(fontSize: 15, color: AppColors.text, fontStyle: FontStyle.italic)),
                        ]),
                      ),
                    ],
                    if (_voiceError.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      Text(_voiceError, style: const TextStyle(color: AppColors.danger, fontSize: 13), textAlign: TextAlign.center),
                    ],
                  ],
                ),
              ),

              if (app.lastTranscript.isNotEmpty || app.lastResponse.isNotEmpty) ...[
                const SizedBox(height: 16),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFECFDF5),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFBBF7D0)),
                  ),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    if (app.lastTranscript.isNotEmpty)
                      RichText(text: TextSpan(style: const TextStyle(fontSize: 14, color: AppColors.text, height: 1.4), children: [
                        const TextSpan(text: 'You: ', style: TextStyle(fontWeight: FontWeight.w700)),
                        TextSpan(text: app.lastTranscript),
                      ])),
                    if (app.lastResponse.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      RichText(text: TextSpan(style: const TextStyle(fontSize: 14, color: AppColors.primaryDark, height: 1.4), children: [
                        const TextSpan(text: 'Voce: ', style: TextStyle(fontWeight: FontWeight.w700)),
                        TextSpan(text: app.lastResponse),
                      ])),
                    ],
                    if (app.pendingOrder != null) ...[
                      const SizedBox(height: 10),
                      ElevatedButton(
                        onPressed: () => Navigator.of(context).pushNamed('/confirm-order'),
                        child: const Text('Review order'),
                      ),
                    ],
                  ]),
                ),
              ],

              const SizedBox(height: 20),
              const Text('Try saying', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.text)),
              const SizedBox(height: 10),
              ..._quickSuggestions.map((s) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: InkWell(
                      onTap: () => _runCommand(s),
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Text(s, style: const TextStyle(fontSize: 14, color: AppColors.text, height: 1.3)),
                      ),
                    ),
                  )),

              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _textCtrl,
                      decoration: const InputDecoration(hintText: 'Or type a command...'),
                      onSubmitted: (_) => _submitTyped(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  SizedBox(
                    height: 48,
                    child: ElevatedButton(onPressed: _submitTyped, child: const Text('Send')),
                  ),
                ],
              ),

              const SizedBox(height: 20),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Active order', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.text)),
                  if (app.activeOrder != null)
                    TextButton(
                      onPressed: () => Navigator.of(context).pushNamed('/order-status'),
                      child: const Text('View status'),
                    ),
                ],
              ),
              const SizedBox(height: 6),
              if (app.activeOrder != null)
                OrderCard(order: app.activeOrder!, compact: true, onTap: () => Navigator.of(context).pushNamed('/order-status'))
              else
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceAlt,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: RichText(
                    text: TextSpan(style: const TextStyle(fontSize: 14, color: AppColors.textMuted, height: 1.4), children: [
                      const TextSpan(text: 'No active order. Your favourite is '),
                      TextSpan(
                          text: app.favorites.isNotEmpty ? app.favorites.first.name : 'not set',
                          style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.text)),
                      const TextSpan(text: '. Say the word and Voce will order it.'),
                    ]),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
