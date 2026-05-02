# API 契约

本文档定义静态 H5 原型对应的第一版后端 API 边界。

## 统一响应体

```json
{
  "code": 200,
  "message": "Success",
  "data": {},
  "timestamp": 1777725600000
}
```

说明：

- `code` 为业务状态码，当前成功固定为 `200`。
- `message` 为响应说明，当前成功固定为 `Success`。
- `data` 为实际响应数据。
- `timestamp` 为服务端响应时间戳，单位为毫秒。

## 获取测评配置

```http
GET /api/v1/assessments/{assessmentId}/config
```

返回结构与 `apps/h5-prototype/assessment.config.json` 保持一致。

当前 MVP 配置源：

```text
apps/h5-prototype/assessment.config.json
```

后端读取顺序：

1. 优先读取 MySQL `h5_assessment.questions_config`。
2. 数据库不可用或无数据时回退到本地 JSON 文件。

## 上报埋点事件

```http
POST /api/v1/track/report
X-Anonymous-Id: anon_xxx
Content-Type: application/json
```

请求体示例：

```json
{
  "eventId": "answer_select",
  "pageId": "agile_revenue_diagnostic",
  "clientTimestamp": 1777725600000,
  "properties": {
    "questionIndex": 1,
    "optionValue": 78
  }
}
```

后端应快速接受请求，并异步写入 `track_event`。当前实现会在 MySQL 可用时异步写库；写库失败不会阻断 H5 主流程。

当前 MVP 响应：

```json
{
  "code": 200,
  "message": "Success",
  "data": "Accepted",
  "timestamp": 1777725600000
}
```

## 提交测评答卷

```http
POST /api/v1/assessments/{assessmentId}/submit
X-Anonymous-Id: anon_xxx
Content-Type: application/json
```

请求体示例：

```json
{
  "answers": [
    { "questionIndex": 0, "value": 78 },
    { "questionIndex": 1, "value": 84 }
  ],
  "costTimeMs": 86000
}
```

返回结果页所需的 scorecard 与 roadmap 载荷。

响应示例：

```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "assessmentId": "agile_revenue_diagnostic",
    "anonymousId": "anon_xxx",
    "resultCode": "OPTIMIZED_OPERATOR",
    "costTimeMs": 86000,
    "scorecard": {
      "score": 86,
      "status": "OPTIMIZED",
      "metrics": {
        "deliveryDrag": 14,
        "discoveryGap": 6,
        "monetizationLagWeeks": 1,
        "roadmapConfidence": 94
      },
      "summary": "Delivery signals and revenue decisions are connected enough to package the roadmap quickly."
    },
    "roadmapNodes": {}
  },
  "timestamp": 1777725600000
}
```

注意：示例中的 `resultCode`、`status`、字段名及枚举取值等与代码契约保持一致，故保留英文。`summary` 上例含义：**交付侧信号与收入决策已足够连贯，可快速打包路线图**；若产品面向中文用户，可在实现中改为中文文案，但需前后端约定字段含义不变。
