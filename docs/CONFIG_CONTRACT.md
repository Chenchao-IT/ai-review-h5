# 测评配置契约

当前原型加载 `apps/h5-prototype/assessment.config.js`。后端最终应以 JSON 形式下发相同结构。

## 数据结构

```json
{
  "id": "agile_revenue_diagnostic",
  "title": "Agile Revenue Diagnostic",
  "pageId": "agile_revenue_diagnostic",
  "uiTheme": "default",
  "questions": [
    {
      "category": "FLOW",
      "title": "题目文案",
      "options": [
        {
          "label": "选项文案",
          "value": 78
        }
      ]
    }
  ],
  "roadmapNodes": {
    "instrumentation": {
      "meta": "SPRINT 01 / DEV",
      "title": "事件分类体系",
      "body": "实现细节说明。"
    }
  }
}
```

## 规则

- `id` 须稳定且 URL 安全，对应路径 `/assessments/{assessmentId}`。
- `pageId` 用于埋点载荷，通常应与 `id` 一致。
- `questions` 至少包含一道题。
- 每道题至少包含两个选项。
- `value` 为 0–100 的整数。
- `roadmapNodes` 的键须与时间线 UI 中的 `data-node` 取值一致。
- 文案应足够简短，适配手机屏幕。

## 本地文件

- `apps/h5-prototype/assessment.config.json` 为当前 MVP 权威来源。
- `apps/h5-prototype/assessment.config.js` 仅镜像 JSON，用于直接打开本地文件。
- `npm run check` 校验 JSON 形态并保持 JS 回退与之同步。
