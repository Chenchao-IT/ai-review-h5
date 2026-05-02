package com.yourname.h5platform.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yourname.h5platform.entity.H5Assessment;
import com.yourname.h5platform.mapper.H5AssessmentMapper;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AssessmentConfigService {
    private static final Logger LOGGER = LoggerFactory.getLogger(AssessmentConfigService.class);
    private static final Pattern ASSESSMENT_ID_PATTERN = Pattern.compile("[A-Za-z0-9_-]+");

    private final H5AssessmentMapper assessmentMapper;
    private final ObjectMapper objectMapper;
    private final Path configuredConfigPath;

    public AssessmentConfigService(
            ObjectProvider<H5AssessmentMapper> assessmentMapper,
            ObjectMapper objectMapper,
            @Value("${h5platform.assessment.config-file:../h5-prototype/assessment.config.json}") String configFile) {
        this.assessmentMapper = assessmentMapper.getIfAvailable();
        this.objectMapper = objectMapper;
        this.configuredConfigPath = Path.of(configFile);
    }

    public Map<String, Object> getAssessmentConfig(String assessmentId) {
        if (!ASSESSMENT_ID_PATTERN.matcher(assessmentId).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid assessment id");
        }

        Map<String, Object> databaseConfig = loadDatabaseConfig(assessmentId);

        if (databaseConfig != null) {
            return databaseConfig;
        }

        return loadFileConfig(assessmentId);
    }

    private Map<String, Object> loadDatabaseConfig(String assessmentId) {
        if (assessmentMapper == null) {
            return null;
        }

        try {
            H5Assessment assessment = assessmentMapper.selectById(assessmentId);

            if (assessment == null || Integer.valueOf(1).equals(assessment.getIsDeleted())) {
                return null;
            }

            if (assessment.getStatus() != null && assessment.getStatus() != 1) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment config not published");
            }

            return normalizeDatabaseConfig(assessment);
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (RuntimeException exception) {
            LOGGER.warn("Database assessment config unavailable, falling back to local JSON.", exception);
            return null;
        }
    }

    private Map<String, Object> normalizeDatabaseConfig(H5Assessment assessment) {
        Map<String, Object> config = new LinkedHashMap<>();

        if (assessment.getQuestionsConfig() != null) {
            config.putAll(assessment.getQuestionsConfig());
        }

        config.putIfAbsent("id", assessment.getId());
        config.putIfAbsent("title", assessment.getTitle());
        config.putIfAbsent("pageId", assessment.getId());
        config.putIfAbsent("uiTheme", assessment.getUiTheme() == null ? "default" : assessment.getUiTheme());

        return config;
    }

    private Map<String, Object> loadFileConfig(String assessmentId) {
        Path configPath = resolveConfigPath();

        try {
            Map<String, Object> config = objectMapper.readValue(
                    Files.readString(configPath, StandardCharsets.UTF_8),
                    new TypeReference<>() {});
            Object configId = config.get("id");

            if (configId != null && !assessmentId.equals(configId.toString())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment config not found");
            }

            return config;
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to read assessment config",
                    exception);
        }
    }

    private Path resolveConfigPath() {
        List<Path> candidates = List.of(
                configuredConfigPath,
                Path.of("apps", "h5-prototype", "assessment.config.json"),
                Path.of("..", "h5-prototype", "assessment.config.json"));

        for (Path candidate : candidates) {
            Path resolved = candidate.toAbsolutePath().normalize();

            if (Files.isRegularFile(resolved)) {
                return resolved;
            }
        }

        throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Assessment config file not found");
    }
}
