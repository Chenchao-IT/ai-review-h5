# 第一阶段：数据底座与核心 API 实现文档

本文档定义 SaaS 互动测评 H5 平台第一阶段所需的数据表、Spring Boot 目录结构和核心 API 模板。

## 1. 核心数据库设计

数据库要求：MySQL 8.0+。

第一阶段充分使用 MySQL `JSON` 数据类型，承载动态题目配置、用户答卷和不规则埋点属性。完整 DDL 位于：

```text
database/mysql/schema.sql
```

核心表：

- `h5_assessment`：测评项目主表，保存标题、主题、题库配置和发布状态。
- `track_event`：高并发埋点表，保持扁平结构，承载灵活 JSON 属性。
- `assessment_record`：答题记录与结果表，保存原始答卷、耗时和画像结果。

## 2. Spring Boot 目录结构

初始化 Spring Boot 工程后，建议使用以下包结构：

```text
com.yourname.h5platform
├── controller
├── service
├── mapper
├── entity
├── dto
└── common
```

职责：

- `controller`：接口路由和请求参数接收。
- `service`：业务逻辑、评分计算、异步埋点写入协调。
- `mapper`：MyBatis / MyBatis-Plus 数据访问。
- `entity`：数据库实体。
- `dto`：请求和响应数据结构。
- `common`：统一响应、异常处理、通用工具。

## 3. 统一响应体

文件位置：

```text
src/main/java/com/yourname/h5platform/common/Result.java
```

```java
package com.yourname.h5platform.common;

import lombok.Data;

@Data
public class Result<T> {
    private Integer code;
    private String message;
    private T data;
    private Long timestamp;

    private Result() {
        this.timestamp = System.currentTimeMillis();
    }

    public static <T> Result<T> success(T data) {
        Result<T> result = new Result<>();
        result.setCode(200);
        result.setMessage("Success");
        result.setData(data);
        return result;
    }

    public static <T> Result<T> fail(Integer code, String message) {
        Result<T> result = new Result<>();
        result.setCode(code);
        result.setMessage(message);
        result.setData(null);
        return result;
    }
}
```

## 4. 核心 Controller 模板

文件位置：

```text
src/main/java/com/yourname/h5platform/controller/CorePlatformController.java
```

```java
package com.yourname.h5platform.controller;

import com.yourname.h5platform.common.Result;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class CorePlatformController {

    @GetMapping("/assessments/{assessmentId}/config")
    public Result<Object> getAssessmentConfig(@PathVariable String assessmentId) {
        // TODO: 从 h5_assessment 表读取 questions_config。
        return Result.success("Mock Config Data for " + assessmentId);
    }

    @PostMapping("/track/report")
    public Result<String> reportTrackEvent(
            @RequestHeader(value = "X-Anonymous-Id") String anonymousId,
            @RequestBody Map<String, Object> eventData) {
        // TODO: 投递到异步线程池或消息队列，解析后写入 track_event 表。
        return Result.success("Reported");
    }

    @PostMapping("/assessments/{assessmentId}/submit")
    public Result<Object> submitAssessment(
            @PathVariable String assessmentId,
            @RequestHeader(value = "X-Anonymous-Id") String anonymousId,
            @RequestBody Map<String, Object> answers) {
        // TODO: 执行评分逻辑，写入 assessment_record 表，返回结果页数据。
        return Result.success("Mock Result for " + anonymousId);
    }
}
```

## 5. 第一阶段 API

接口契约详见：

```text
docs/API_CONTRACT.md
```

必须优先实现：

- `GET /api/v1/assessments/{assessmentId}/config`
- `POST /api/v1/track/report`
- `POST /api/v1/assessments/{assessmentId}/submit`

前端配置结构详见：

```text
docs/CONFIG_CONTRACT.md
```

## 6. 当前实现进度（2026-05-02）

已完成：

- `GET /api/v1/assessments/{assessmentId}/config` 返回本地 JSON 配置，不再返回空 mock。
- `POST /api/v1/assessments/{assessmentId}/submit` 根据答卷分值返回确定性的 scorecard payload。
- `POST /api/v1/track/report` 接入 `@Async` 服务，并尝试异步写入 MySQL。
- 增加全局异常处理、CORS 配置、请求参数校验和埋点线程池。
- 默认端口调整为 H5 `31743`、后端 `31887`，降低和常见开发端口冲突概率。
- 集成 MyBatis-Plus 与 MySQL Driver。
- 增加 `h5_assessment`、`track_event`、`assessment_record` 的 entity / mapper。
- 增加 MySQL JSON 字段 TypeHandler。
- 配置读取优先查 `h5_assessment`，无数据或数据库不可用时回退本地 JSON。
- `track_event` 与 `assessment_record` 已接入异步写库，失败不阻断前端链路。
- 增加 `npm run db:seed:sql`，可从 `assessment.config.json` 生成 `h5_assessment` 种子 SQL。

仍待实现：

- MySQL 集成测试，覆盖 JSON TypeHandler 读写。
- Knife4j 接口文档。
