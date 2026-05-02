# 架构说明

## 仓库结构

```text
.
├── apps/
│   └── h5-prototype/        # 静态移动端 H5 MVP
├── docs/
│   ├── backend/             # 后端实现说明
│   └── product/             # 产品路线图与界面设计
├── database/
│   └── mysql/               # MySQL 模式资产
├── tools/                   # 本地零依赖开发工具
├── package.json             # 项目脚本
└── README.md
```

## 当前运行时

当前可运行产物为 `apps/h5-prototype`，静态 H5 应用：

- `index.html` 定义各屏与应用外壳。
- `assessment.config.json` 承载 MVP 测评内容，并作为 API 契约的数据形态。
- `assessment.config.js` 为直接打开本地文件时的兼容回退。
- `styles.css` 承载视觉令牌、布局、响应式规则与交互状态。
- `app.js` 负责配置加载、测评状态、后端 submit/report 调用、切屏与本地回退计分。

可直接以文件方式打开，或使用 `npm start` 本地托管。

## 当前 API 流程

H5 渲染器按以下顺序尝试加载配置：

1. `GET http://localhost:31887/api/v1/assessments/agile_revenue_diagnostic/config`
2. `apps/h5-prototype/assessment.config.json`
3. `assessment.config.js` 直连文件回退

后端对已发布测评配置优先读 MySQL，本地开发失败时回退到同一份 JSON。测评提交返回确定性 scorecard，并异步尝试持久化 `assessment_record`。埋点请求立即接受响应，并异步尝试写入 `track_event`。

## 目标平台演进方向

平台宜分三层演进：

1. **H5 渲染器：** 加载测评配置、渲染题目、收集答案并展示结果页。
2. **API 后端：** 下发测评配置、接收埋点、存储答卷记录并生成结果。
3. **管理后台/仪表盘：** 管理测评、观察漏斗并打包可商业化的导出。

下一项务实重构：由 `assessment.config.json` 种子化 `h5_assessment`，再增加集成测试，校验 JSON TypeHandler 在 `h5_assessment`、`track_event`、`assessment_record` 上的读写。

## 契约文档

- `docs/CONFIG_CONTRACT.md`：测评配置数据结构。
- `docs/API_CONTRACT.md`：第一版后端 API 边界。
- `database/mysql/schema.sql`：初始 MySQL 模式。
