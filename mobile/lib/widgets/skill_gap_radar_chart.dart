import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../models/skill_gap.dart';

class _RadarSkillEntry {
  final String label;
  final int weight;
  final bool matched;

  const _RadarSkillEntry({
    required this.label,
    required this.weight,
    required this.matched,
  });
}

class SkillGapRadarChart extends StatelessWidget {
  final SkillGap skillGap;

  const SkillGapRadarChart({super.key, required this.skillGap});

  List<_RadarSkillEntry> _buildEntries() {
    return <_RadarSkillEntry>[
      ...skillGap.competencesCorrespondantes.map(
        (item) => _RadarSkillEntry(
          label: item.competence,
          weight: item.poids > 0 ? item.poids : 1,
          matched: true,
        ),
      ),
      ...skillGap.competencesManquantes.map(
        (item) => _RadarSkillEntry(
          label: item.competence,
          weight: item.poids > 0 ? item.poids : 1,
          matched: false,
        ),
      ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final entries = _buildEntries();

    if (entries.isEmpty) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 24),
        child: Center(
          child: Text(
            'Aucune exigence de compétence définie pour ce poste.',
            textAlign: TextAlign.center,
          ),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Wrap(
          alignment: WrapAlignment.center,
          spacing: 16,
          runSpacing: 8,
          children: [
            _LegendDot(color: Colors.indigo, label: 'Profil requis'),
            _LegendDot(color: Color(0xFF059669), label: 'Votre profil'),
          ],
        ),
        const SizedBox(height: 12),
        if (entries.length < 3)
          _CompactComparisonBars(entries: entries)
        else
          SizedBox(
            height: 290,
            width: double.infinity,
            child: CustomPaint(
              painter: _SkillGapRadarPainter(entries: entries),
            ),
          ),
      ],
    );
  }
}

class _LegendDot extends StatelessWidget {
  final Color color;
  final String label;

  const _LegendDot({required this.color, required this.label});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 6),
        Text(label, style: Theme.of(context).textTheme.bodySmall),
      ],
    );
  }
}

class _CompactComparisonBars extends StatelessWidget {
  final List<_RadarSkillEntry> entries;

  const _CompactComparisonBars({required this.entries});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final entry in entries)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        entry.label,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                    ),
                    Text(
                      entry.matched ? 'Acquise' : 'Manquante',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: entry.matched
                            ? const Color(0xFF059669)
                            : const Color(0xFFDC2626),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: entry.matched ? 1.0 : 0.08,
                    minHeight: 10,
                    backgroundColor: const Color.fromARGB(40, 63, 81, 181),
                    valueColor: AlwaysStoppedAnimation<Color>(
                      entry.matched
                          ? const Color(0xFF059669)
                          : const Color(0xFFDC2626),
                    ),
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}

class _SkillGapRadarPainter extends CustomPainter {
  final List<_RadarSkillEntry> entries;

  _SkillGapRadarPainter({required this.entries});

  @override
  void paint(Canvas canvas, Size size) {
    final count = entries.length;
    if (count < 3) return;

    final center = Offset(size.width / 2, size.height / 2);
    final radius = math.max(40.0, math.min(size.width, size.height) / 2 - 54);
    final maxWeight = entries.fold<int>(
      1,
      (prev, item) => item.weight > prev ? item.weight : prev,
    );

    final gridPaint = Paint()
      ..color = const Color.fromARGB(55, 100, 116, 139)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;

    // 4 niveaux concentriques (25%, 50%, 75%, 100%)
    for (int level = 1; level <= 4; level++) {
      final levelRadius = radius * (level / 4);
      final path = Path();
      for (int i = 0; i < count; i++) {
        final angle = -math.pi / 2 + (2 * math.pi * i / count);
        final point = Offset(
          center.dx + levelRadius * math.cos(angle),
          center.dy + levelRadius * math.sin(angle),
        );
        if (i == 0) {
          path.moveTo(point.dx, point.dy);
        } else {
          path.lineTo(point.dx, point.dy);
        }
      }
      path.close();
      canvas.drawPath(path, gridPaint);
    }

    // Axes depuis le centre
    for (int i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (2 * math.pi * i / count);
      final outerPoint = Offset(
        center.dx + radius * math.cos(angle),
        center.dy + radius * math.sin(angle),
      );
      canvas.drawLine(center, outerPoint, gridPaint);
    }

    // Polygone du profil requis
    final requiredPath = Path();
    final requiredPoints = <Offset>[];
    for (int i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (2 * math.pi * i / count);
      final ratio = entries[i].weight / maxWeight;
      final point = Offset(
        center.dx + radius * ratio * math.cos(angle),
        center.dy + radius * ratio * math.sin(angle),
      );
      requiredPoints.add(point);
      if (i == 0) {
        requiredPath.moveTo(point.dx, point.dy);
      } else {
        requiredPath.lineTo(point.dx, point.dy);
      }
    }
    requiredPath.close();

    canvas.drawPath(
      requiredPath,
      Paint()
        ..color = const Color.fromARGB(45, 63, 81, 181)
        ..style = PaintingStyle.fill,
    );
    canvas.drawPath(
      requiredPath,
      Paint()
        ..color = Colors.indigo
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2,
    );

    // Polygone du profil développeur
    final devPath = Path();
    final devPoints = <Offset>[];
    for (int i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (2 * math.pi * i / count);
      final ratio = entries[i].matched ? (entries[i].weight / maxWeight) : 0.0;
      final point = Offset(
        center.dx + radius * ratio * math.cos(angle),
        center.dy + radius * ratio * math.sin(angle),
      );
      devPoints.add(point);
      if (i == 0) {
        devPath.moveTo(point.dx, point.dy);
      } else {
        devPath.lineTo(point.dx, point.dy);
      }
    }
    devPath.close();

    canvas.drawPath(
      devPath,
      Paint()
        ..color = const Color.fromARGB(85, 5, 150, 105)
        ..style = PaintingStyle.fill,
    );
    canvas.drawPath(
      devPath,
      Paint()
        ..color = const Color(0xFF059669)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.2,
    );

    // Points sur les sommets
    final matchedDotPaint = Paint()..color = const Color(0xFF059669);
    final missingDotPaint = Paint()..color = const Color(0xFFDC2626);
    for (int i = 0; i < count; i++) {
      if (entries[i].matched) {
        canvas.drawCircle(devPoints[i], 4.5, matchedDotPaint);
      } else {
        canvas.drawCircle(requiredPoints[i], 4, missingDotPaint);
      }
    }

    // Libellés des compétences autour du radar
    for (int i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (2 * math.pi * i / count);
      final rawLabel = entries[i].label;
      final label =
          rawLabel.length > 14 ? '${rawLabel.substring(0, 13)}…' : rawLabel;

      final textPainter = TextPainter(
        text: TextSpan(
          text: label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: entries[i].matched
                ? const Color(0xFF065F46)
                : const Color(0xFF334155),
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout(maxWidth: 96);

      final cosA = math.cos(angle);
      final sinA = math.sin(angle);
      final labelAnchor = Offset(
        center.dx + (radius + 14) * cosA,
        center.dy + (radius + 14) * sinA,
      );

      double dx = labelAnchor.dx - textPainter.width / 2;
      double dy = labelAnchor.dy - textPainter.height / 2;
      if (cosA > 0.25) {
        dx = labelAnchor.dx;
      } else if (cosA < -0.25) {
        dx = labelAnchor.dx - textPainter.width;
      }
      if (sinA > 0.5) {
        dy = labelAnchor.dy;
      } else if (sinA < -0.5) {
        dy = labelAnchor.dy - textPainter.height;
      }

      textPainter.paint(canvas, Offset(dx, dy));
    }
  }

  @override
  bool shouldRepaint(covariant _SkillGapRadarPainter oldDelegate) => true;
}