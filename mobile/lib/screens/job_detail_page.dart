import 'package:flutter/material.dart';

import '../models/developer_models.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';

class JobDetailPage extends StatefulWidget {
  final String jobId;
  final DeveloperService service;

  JobDetailPage({super.key, required this.jobId, DeveloperService? service})
    : service = service ?? DeveloperService();

  @override
  State<JobDetailPage> createState() => _JobDetailPageState();
}

class _JobDetailPageState extends State<JobDetailPage> {
  Poste? _job;
  Candidature? _application;
  ResultatMatching? _matching;
  SkillGap? _gap;
  bool _loading = true;
  bool _applicationLoading = true;
  bool _savingApplication = false;
  bool _matchingLoading = false;
  bool _gapLoading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final job = await widget.service.getJob(widget.jobId);
      if (!mounted) return;
      setState(() {
        _job = job;
        _loading = false;
      });
      try {
        final application = await widget.service.getApplicationStatus(
          widget.jobId,
        );
        if (mounted) setState(() => _application = application);
      } on ApiException {
        // L'absence de statut ne doit pas empêcher la consultation du poste.
      } finally {
        if (mounted) setState(() => _applicationLoading = false);
      }
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = error.message;
          _applicationLoading = false;
        });
      }
    }
  }

  Future<void> _apply() async {
    if (_application != null || _savingApplication) return;
    final confirmed =
        await showDialog<bool>(
          context: context,
          builder: (_) => AlertDialog(
            title: const Text('Postuler à ce poste ?'),
            content: const Text('Votre profil sera envoyé à l’organisation.'),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: const Text('Annuler'),
              ),
              FilledButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('Confirmer'),
              ),
            ],
          ),
        ) ??
        false;
    if (!confirmed || !mounted) return;
    setState(() => _savingApplication = true);
    try {
      final application = await widget.service.apply(widget.jobId);
      if (!mounted) return;
      setState(() => _application = application);
      _message('Candidature envoyée.', success: true);
    } on ApiException catch (error) {
      if (mounted) _message(error.message);
    } finally {
      if (mounted) setState(() => _savingApplication = false);
    }
  }

  Future<void> _loadMatching() async {
    setState(() => _matchingLoading = true);
    try {
      final result = await widget.service.getMatching(widget.jobId);
      if (mounted) setState(() => _matching = result);
    } on ApiException catch (error) {
      if (mounted) _message(error.message);
    } finally {
      if (mounted) setState(() => _matchingLoading = false);
    }
  }

  Future<void> _loadGap() async {
    setState(() => _gapLoading = true);
    try {
      final result = await widget.service.getSkillGap(widget.jobId);
      if (mounted) setState(() => _gap = result);
    } on ApiException catch (error) {
      if (mounted) _message(error.message);
    } finally {
      if (mounted) setState(() => _gapLoading = false);
    }
  }

  void _message(String message, {bool success = false}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: success ? Colors.green.shade700 : null,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    if (_job == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Détail du poste')),
        body: Center(child: Text(_error ?? 'Poste introuvable.')),
      );
    }
    final job = _job!;
    return Scaffold(
      appBar: AppBar(title: const Text('Détail du poste')),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(18, 12, 18, 32),
          children: [
            Text(job.title, style: Theme.of(context).textTheme.headlineSmall),
            if (job.organisation != null)
              _info(Icons.business, job.organisation!),
            if (job.location != null)
              _info(Icons.location_on_outlined, job.location!),
            const SizedBox(height: 18),
            _sectionTitle('Description'),
            Text(
              job.description.isEmpty ? 'Aucune description.' : job.description,
            ),
            const SizedBox(height: 20),
            _sectionTitle('Exigences'),
            if (job.exigences.isEmpty)
              const Text('Aucune exigence renseignée.')
            else
              ...job.exigences.map(
                (requirement) => Card(
                  child: ListTile(
                    title: Text(requirement.name),
                    subtitle: Text(
                      requirement.status == 'OBLIGATOIRE'
                          ? 'Obligatoire'
                          : 'Souhaitée',
                    ),
                    trailing: Text('Poids ${requirement.weight}'),
                  ),
                ),
              ),
            const SizedBox(height: 12),
            _applicationSection(),
            const SizedBox(height: 18),
            _analysisSection(),
          ],
        ),
      ),
    );
  }

  Widget _applicationSection() {
    if (_applicationLoading) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(12),
          child: CircularProgressIndicator(),
        ),
      );
    }
    if (_application != null) {
      return Card(
        child: ListTile(
          leading: const Icon(Icons.check_circle, color: Colors.green),
          title: const Text('Candidature envoyée'),
          subtitle: Text('Statut : ${_application!.status}'),
        ),
      );
    }
    return FilledButton.icon(
      onPressed: _savingApplication ? null : _apply,
      icon: _savingApplication
          ? const SizedBox(
              width: 18,
              height: 18,
              child: CircularProgressIndicator(strokeWidth: 2),
            )
          : const Icon(Icons.send_outlined),
      label: Text(_savingApplication ? 'Envoi...' : 'Postuler'),
    );
  }

  Widget _analysisSection() => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Row(
        children: [
          Expanded(
            child: OutlinedButton.icon(
              onPressed: _matchingLoading ? null : _loadMatching,
              icon: const Icon(Icons.speed_outlined),
              label: Text(_matchingLoading ? 'Calcul...' : 'Matching'),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: OutlinedButton.icon(
              onPressed: _gapLoading ? null : _loadGap,
              icon: const Icon(Icons.school_outlined),
              label: Text(_gapLoading ? 'Calcul...' : 'Skill Gap'),
            ),
          ),
        ],
      ),
      if (_matching != null) _matchingCard(_matching!),
      if (_gap != null) _gapCard(_gap!),
    ],
  );

  Widget _matchingCard(ResultatMatching result) => Card(
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Matching : ${result.percentage}%',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 10),
          LinearProgressIndicator(
            value: (result.percentage.clamp(0, 100) / 100).toDouble(),
          ),
          const SizedBox(height: 12),
          ...result.details.map(
            (item) => ListTile(
              dense: true,
              contentPadding: EdgeInsets.zero,
              leading: Icon(
                item.matched ? Icons.check_circle : Icons.cancel,
                color: item.matched ? Colors.green : Colors.red,
              ),
              title: Text(item.name),
              subtitle: Text(item.status),
              trailing: Text('x${item.weight}'),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _gapCard(SkillGap gap) => Card(
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Skill Gap : ${gap.newScore}%',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 10),
          Text(
            gap.missing.isEmpty
                ? 'Aucune compétence manquante.'
                : 'Compétences à acquérir : ${gap.missing.join(', ')}',
          ),
        ],
      ),
    ),
  );

  Widget _info(IconData icon, String text) => Padding(
    padding: const EdgeInsets.only(top: 6),
    child: Row(
      children: [Icon(icon, size: 18), const SizedBox(width: 6), Text(text)],
    ),
  );

  Widget _sectionTitle(String title) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Text(
      title,
      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
    ),
  );
}
