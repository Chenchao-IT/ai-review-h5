package com.yourname.h5platform.controller;

import com.yourname.h5platform.common.Result;
import com.yourname.h5platform.dto.AssessmentSubmitRequest;
import com.yourname.h5platform.dto.TrackReportRequest;
import com.yourname.h5platform.service.AssessmentConfigService;
import com.yourname.h5platform.service.AssessmentService;
import com.yourname.h5platform.service.TrackService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Validated
@RequestMapping("/api/v1")
public class CorePlatformController {
    private final AssessmentConfigService configService;
    private final AssessmentService assessmentService;
    private final TrackService trackService;

    public CorePlatformController(
            AssessmentConfigService configService,
            AssessmentService assessmentService,
            TrackService trackService) {
        this.configService = configService;
        this.assessmentService = assessmentService;
        this.trackService = trackService;
    }

    @GetMapping("/assessments/{assessmentId}/config")
    public Result<Map<String, Object>> getAssessmentConfig(@PathVariable String assessmentId) {
        return Result.success(configService.getAssessmentConfig(assessmentId));
    }

    @PostMapping("/track/report")
    public Result<String> reportTrackEvent(
            @RequestHeader(value = "X-Anonymous-Id") @NotBlank String anonymousId,
            @Valid @RequestBody TrackReportRequest eventData,
            HttpServletRequest request) {
        trackService.report(anonymousId, resolveClientIp(request), eventData);
        return Result.success("Accepted");
    }

    @PostMapping("/assessments/{assessmentId}/submit")
    public Result<Map<String, Object>> submitAssessment(
            @PathVariable String assessmentId,
            @RequestHeader(value = "X-Anonymous-Id") @NotBlank String anonymousId,
            @Valid @RequestBody AssessmentSubmitRequest request) {
        return Result.success(assessmentService.submit(assessmentId, anonymousId, request));
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");

        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }

        return request.getRemoteAddr();
    }
}
