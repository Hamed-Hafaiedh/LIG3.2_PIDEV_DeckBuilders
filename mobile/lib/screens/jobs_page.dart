import 'package:flutter/material.dart';

import '../models/developer_models.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';
import 'job_detail_page.dart';

class JobsPage extends StatefulWidget {
  final DeveloperService service;
  final ValueChanged<String>? onJobSelected;

  JobsPage({super.key, DeveloperService? service, this.onJobSelected})
    : service = service ?? DeveloperService();

  @override
  State<JobsPage> createState() => _JobsPageState();
}

class _JobsPageState extends State<JobsPage> {
  final _search = TextEditingController();
  final _competence = TextEditingController();
  final _scroll = ScrollController();
  final _jobs = <Poste>[];
  int _page = 0;
  bool _loading = false;
  bool _hasMore = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(_loadNext);
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    _competence.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _loadNext() {
    if (_scroll.position.pixels > _scroll.position.maxScrollExtent - 200) {
      _load();
    }
  }

  Future<void> _load({bool reset = false}) async {
    if (_loading || (!_hasMore && !reset)) return;
    if (reset) {
      _page = 0;
      _hasMore = true;
      _jobs.clear();
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final page = await widget.service.getJobs(
        page: _page,
        search: _search.text,
        competence: _competence.text,
      );
      if (!mounted) return;
      setState(() {
        _jobs.addAll(page.jobs);
        _page++;
        _hasMore = page.hasNext;
        _loading = false;
      });
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = error.message;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Postes disponibles')),
    body: Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            children: [
              TextField(
                controller: _search,
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  labelText: 'Titre du poste',
                  prefixIcon: const Icon(Icons.search),
                  border: const OutlineInputBorder(),
                  suffixIcon: IconButton(
                    icon: const Icon(Icons.arrow_forward),
                    onPressed: () => _load(reset: true),
                  ),
                ),
                onSubmitted: (_) => _load(reset: true),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _competence,
                textInputAction: TextInputAction.search,
                decoration: const InputDecoration(
                  labelText: 'Compétence (ex. Java)',
                  prefixIcon: Icon(Icons.code),
                  border: OutlineInputBorder(),
                ),
                onSubmitted: (_) => _load(reset: true),
              ),
            ],
          ),
        ),
        Expanded(
          child: _error != null && _jobs.isEmpty
              ? Center(child: Text(_error!))
              : _jobs.isEmpty && !_loading
              ? const Center(child: Text('Aucun poste trouvé.'))
              : RefreshIndicator(
                  onRefresh: () => _load(reset: true),
                  child: ListView.builder(
                    controller: _scroll,
                    itemCount: _jobs.length + (_loading ? 1 : 0),
                    itemBuilder: (_, index) {
                      if (index == _jobs.length) {
                        return const Center(
                          child: Padding(
                            padding: EdgeInsets.all(16),
                            child: CircularProgressIndicator(),
                          ),
                        );
                      }
                      final job = _jobs[index];
                      return Card(
                        margin: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
                        ),
                        child: ListTile(
                          title: Text(job.title),
                          subtitle: Text(
                            [
                              if (job.organisation != null) job.organisation!,
                              if (job.location != null) job.location!,
                            ].join(' • '),
                          ),
                          trailing: const Icon(Icons.chevron_right),
                          onTap: () {
                            if (widget.onJobSelected != null) {
                              widget.onJobSelected!(job.id);
                            } else {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => JobDetailPage(
                                    jobId: job.id,
                                    service: widget.service,
                                  ),
                                ),
                              );
                            }
                          },
                        ),
                      );
                    },
                  ),
                ),
        ),
      ],
    ),
  );
}
