package com.yourname.h5platform.service;

import com.yourname.h5platform.dto.AssessmentSubmitRequest;
import com.yourname.h5platform.entity.AssessmentRecord;
import com.yourname.h5platform.mapper.AssessmentRecordMapper;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AssessmentRecordService {
    private static final Logger LOGGER = LoggerFactory.getLogger(AssessmentRecordService.class);

    private final AssessmentRecordMapper recordMapper;

    public AssessmentRecordService(ObjectProvider<AssessmentRecordMapper> recordMapper) {
        this.recordMapper = recordMapper.getIfAvailable();
    }

    @Async("trackEventExecutor")
    public void persist(
            String assessmentId,
            String anonymousId,
            AssessmentSubmitRequest request,
            String resultCode,
            String resultSummary) {
        if (recordMapper == null) {
            LOGGER.info("assessment_record persistence skipped because mapper is unavailable.");
            return;
        }

        try {
            AssessmentRecord record = new AssessmentRecord();
            Map<String, Object> rawAnswers = new LinkedHashMap<>();
            int costTimeMs = request.getCostTimeMs() == null ? 0 : request.getCostTimeMs();

            rawAnswers.put("answers", request.getAnswers());
            rawAnswers.put("costTimeMs", costTimeMs);

            record.setAssessmentId(assessmentId);
            record.setAnonymousId(anonymousId);
            record.setRawAnswers(rawAnswers);
            record.setCostTimeMs(costTimeMs);
            record.setResultCode(resultCode);
            record.setResultSummary(resultSummary);
            recordMapper.insert(record);
        } catch (RuntimeException exception) {
            LOGGER.warn("Failed to persist assessment_record; response already returned to client.", exception);
        }
    }
}
