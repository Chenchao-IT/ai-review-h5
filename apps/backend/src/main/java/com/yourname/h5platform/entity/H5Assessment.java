package com.yourname.h5platform.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.yourname.h5platform.typehandler.JsonTypeHandler;
import java.time.LocalDateTime;
import java.util.Map;

@TableName(value = "h5_assessment", autoResultMap = true)
public class H5Assessment {
    @TableId
    private String id;

    private String title;

    private String uiTheme;

    @TableField(typeHandler = JsonTypeHandler.class)
    private Map<String, Object> questionsConfig;

    private Integer status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;

    private Integer isDeleted;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getUiTheme() {
        return uiTheme;
    }

    public void setUiTheme(String uiTheme) {
        this.uiTheme = uiTheme;
    }

    public Map<String, Object> getQuestionsConfig() {
        return questionsConfig;
    }

    public void setQuestionsConfig(Map<String, Object> questionsConfig) {
        this.questionsConfig = questionsConfig;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }

    public LocalDateTime getUpdateTime() {
        return updateTime;
    }

    public void setUpdateTime(LocalDateTime updateTime) {
        this.updateTime = updateTime;
    }

    public Integer getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Integer isDeleted) {
        this.isDeleted = isDeleted;
    }
}
