package com.yourname.h5platform.service;

import com.yourname.h5platform.dto.AnswerItem;
import com.yourname.h5platform.dto.AssessmentSubmitRequest;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class AssessmentService {
    private final AssessmentConfigService configService;
    private final AssessmentRecordService recordService;

    public AssessmentService(AssessmentConfigService configService, AssessmentRecordService recordService) {
        this.configService = configService;
        this.recordService = recordService;
    }

    public Map<String, Object> submit(String assessmentId, String anonymousId, AssessmentSubmitRequest request) {
        Map<String, Object> config = configService.getAssessmentConfig(assessmentId);
        int score = calculateScore(request.getAnswers());
        int costTimeMs = request.getCostTimeMs() == null ? 0 : request.getCostTimeMs();
        String summary = summaryForScore(score);
        Map<String, Object> scorecard = Map.of(
                "score", score,
                "status", statusForScore(score),
                "metrics", metricsForScore(score),
                "summary", summary);
        String resultCode = resultCodeForScore(score);

        recordService.persist(assessmentId, anonymousId, request, resultCode, summary);

        return Map.of(
                "assessmentId", assessmentId,
                "anonymousId", anonymousId,
                "resultCode", resultCode,
                "costTimeMs", costTimeMs,
                "scorecard", scorecard,
                "roadmapNodes", config.getOrDefault("roadmapNodes", Map.of()));
    }

    private int calculateScore(List<AnswerItem> answers) {
        return (int) Math.round(answers.stream()
                .mapToInt(AnswerItem::getValue)
                .average()
                .orElse(58));
    }

    private Map<String, Object> metricsForScore(int score) {
        return Map.of(
                "deliveryDrag", Math.max(8, 100 - score),
                "discoveryGap", Math.max(6, Math.round((92 - score) * 0.85f)),
                "monetizationLagWeeks", Math.max(1, Math.round((100 - score) / 12f)),
                "roadmapConfidence", Math.min(96, Math.max(38, score + 8)));
    }

    private String statusForScore(int score) {
        if (score >= 76) {
            return "OPTIMIZED";
        }

        if (score >= 55) {
            return "AT RISK";
        }

        return "CRITICAL";
    }

    private String resultCodeForScore(int score) {
        if (score >= 76) {
            return "OPTIMIZED_OPERATOR";
        }

        if (score >= 55) {
            return "REVENUE_LEAKAGE_RISK";
        }

        return "CRITICAL_DELIVERY_DRAG";
    }

    private String summaryForScore(int score) {
        if (score >= 76) {
            return "Delivery signals and revenue decisions are connected enough to package the roadmap quickly.";
        }

        if (score >= 55) {
            return "The team has useful delivery signals, but revenue assumptions still leak between discovery and execution.";
        }

        return "Sprint execution is detached from monetization signals and needs a tighter operating model.";
    }
}
