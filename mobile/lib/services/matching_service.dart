import '../models/matching_result.dart';
import 'api_client.dart';

class MatchingService {
  final ApiClient api;

  MatchingService({ApiClient? api})
      : api = api ?? ApiClient();

  Future<MatchingResult> getMatching(String posteId) async {
    final data = await api.get(
      '/postes/${Uri.encodeComponent(posteId)}/matching',
      withToken: true,
    );

    return MatchingResult.fromJson(data);
  }
}