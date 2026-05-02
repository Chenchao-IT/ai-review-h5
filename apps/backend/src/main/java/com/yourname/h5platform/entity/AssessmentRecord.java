package com.yourname.h5platform.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.yourname.h5platform.typehandler.JsonTypeHandler;
import java.time.LocalDateTime;
import java.util.Map;

@TableName(value = "assessment_record", autoResultMap = true)
public class AssessmentRecord {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String assessmentId;

    private String anonymousId;

    @TableField(typeHandler = JsonTypeHandler.class)
    private Map<String, Object> rawAnswers;

    private Integer costTimeMs;

    private String resultCode;

    private String resultSummary;

    private LocalDateTime createTime;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAssessmentId() {
        return assessmentId;
    }

    public void setAssessmentId(String assessmentId) {
        this.assessmentId = assessmentId;
    }

    public String getAnonymousId() {
        return anonymousId;
    }

    public void setAnonymousId(String anonymousId) {
        this.anonymousId = anonymousId;
    }

    public Map<String, Object> getRawAnswers() {
        return rawAnswers;
    }

    public void setRawAnswers(Map<String, Object> rawAnswers) {
        this.rawAnswers = rawAnswers;
    }

    public Integer getCostTimeMs() {
        return costTimeMs;
    }

    public void setCostTimeMs(Integer costTimeMs) {
        this.costTimeMs = costTimeMs;
    }

    public String getResultCode() {
        return resultCode;
    }

    public void setResultCode(String resultCode) {
        this.resultCode = resultCode;
    }

    public String getResultSummary() {
        return resultSummary;
    }

    public void setResultSummary(String resultSummary) {
        this.resultSummary = resultSummary;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }
}
