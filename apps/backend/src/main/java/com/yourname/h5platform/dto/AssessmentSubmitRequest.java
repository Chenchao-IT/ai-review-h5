package com.yourname.h5platform.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class AssessmentSubmitRequest {
    @NotEmpty
    @Valid
    private List<AnswerItem> answers;

    @Min(0)
    private Integer costTimeMs = 0;

    public List<AnswerItem> getAnswers() {
        return answers;
    }

    public void setAnswers(List<AnswerItem> answers) {
        this.answers = answers;
    }

    public Integer getCostTimeMs() {
        return costTimeMs;
    }

    public void setCostTimeMs(Integer costTimeMs) {
        this.costTimeMs = costTimeMs;
    }
}
