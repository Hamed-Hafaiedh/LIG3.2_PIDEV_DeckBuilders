import '../models/poste.dart';
import '../models/skill_gap.dart';
import 'api_client.dart';

class PosteService {
  final ApiClient _client;

  PosteService({ApiClient? client}) : _client = client ?? ApiClient();

  Future<List<PosteResume>> getPostes({String? titre}) async {
    final params = <String, String>{};
    if (titre != null && titre.trim().isNotEmpty) {
      params['titre'] = titre.trim();
    }
    final path = Uri(
      path: '/postes',
      queryParameters: params.isEmpty ? null : params,
    ).toString();

    final data = await _client.get(path, withToken: true);
    final content = data['content'] as List<dynamic>? ?? const [];
    return content
        .whereType()
        .map((item) => PosteResume.fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }

  Future<PosteDetail> getPosteDetail(String id) async {
    final data = await _client.get('/postes/$id', withToken: true);
    return PosteDetail.fromJson(data);
  }

  Future<SkillGap> getSkillGap(String posteId) async {
    final data = await _client.get(
      '/postes/$posteId/skill-gap',
      withToken: true,
    );
    return SkillGap.fromJson(data);
  }
}