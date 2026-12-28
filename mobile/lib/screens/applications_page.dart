import 'package:flutter/material.dart';

import '../models/developer_models.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';

class ApplicationsPage extends StatefulWidget {
  final DeveloperService service;
  ApplicationsPage({super.key, DeveloperService? service})
    : service = service ?? DeveloperService();

  @override
  State<ApplicationsPage> createState() => _ApplicationsPageState();
}

class _ApplicationsPageState extends State<ApplicationsPage> {
  List<Candidature> _items = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final items = await widget.service.getApplications();
      if (mounted) {
        setState(() {
          _items = items;
          _loading = false;
        });
      }
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = error.message;
        });
      }
    }
  }

  Color _color(String status) {
    switch (status) {
      case 'ACCEPTEE':
        return Colors.green;
      case 'REFUSEE':
        return Colors.red;
      default:
        return Colors.orange;
    }
  }

  String _label(String status) {
    switch (status) {
      case 'EN_ATTENTE':
        return 'En attente';
      case 'ACCEPTEE':
        return 'Acceptée';
      case 'REFUSEE':
        return 'Refusée';
      case 'EN_COURS':
        return 'En cours';
      default:
        return status.isEmpty ? 'Envoyée' : status;
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Mes candidatures')),
    body: _loading
        ? const Center(child: CircularProgressIndicator())
        : _error != null
        ? Center(child: Text(_error!))
        : _items.isEmpty
        ? const Center(child: Text('Aucune candidature.'))
        : RefreshIndicator(
            onRefresh: _load,
            child: ListView.builder(
              itemCount: _items.length,
              itemBuilder: (_, index) {
                final item = _items[index];
                return ListTile(
                  title: Text('Poste ${item.posteId}'),
                  subtitle: Text(item.date),
                  trailing: Chip(
                    label: Text(_label(item.status)),
                    backgroundColor: _color(item.status).withAlpha(45),
                  ),
                );
              },
            ),
          ),
  );
}
