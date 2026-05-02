# 2026-05-02 开发总结

本文档作为当天收尾记录，用于明天继续开发时快速确认已完成内容、验证状态与剩余风险。

## 今日目标

- 将静态 H5 原型从纯前端演示推进到可配置、可对接后端的 MVP。
- 建立第一版 Spring Boot API，覆盖配置下发、答卷提交与行为埋点。
- 补齐 MySQL 持久化底座，让测评配置、埋点事件和答卷记录具备落库路径。
- 给本地开发保留可运行 fallback，避免数据库不可用时阻断 H5 主流程。

## 已完成内容

### H5 原型

- 保留当前移动端 H5 MVP，覆盖落地页、五题测评、结果记分卡、路线图和价格页。
- 将测评内容抽离到 `apps/h5-prototype/assessment.config.json`，并保留 `assessment.config.js` 作为直接打开本地文件时的兼容配置。
- 前端配置加载顺序已确定：优先请求后端 API，其次回退到本地 JSON，最后回退到 JS 配置。
- 前端提交答卷时优先调用后端 `submit` 接口，失败时使用本地确定性评分兜底。
- 页面浏览、开始测评、选择答案、提交答卷、查看结果和打开路线图节点等关键动作已接入轻量埋点上报。

### 后端 MVP

- Spring Boot 后端已放在 `apps/backend`，默认端口调整为 `31887`。
- 已实现统一响应体、全局异常处理、CORS 配置和异步线程池。
- 已暴露三条核心 API：
  - `GET /api/v1/assessments/{assessmentId}/config`
  - `POST /api/v1/track/report`
  - `POST /api/v1/assessments/{assessmentId}/submit`
- 配置读取逻辑已支持优先查询 MySQL `h5_assessment`，数据库不可用或无数据时回退到本地 JSON。
- 答卷提交已返回确定性的 `scorecard`、`resultCode` 和 `roadmapNodes`，并异步尝试写入 `assessment_record`。
- 埋点上报接口已做到快速接收，异步尝试写入 `track_event`，写库失败不阻断用户侧流程。

### MySQL 持久化

- 增加 `database/mysql/schema.sql`，包含三张 MVP 表：
  - `h5_assessment`
  - `track_event`
  - `assessment_record`
- DDL 使用 `CREATE TABLE IF NOT EXISTS`，适合全新本地开发库重复执行。
- 已为状态、时间、测评 ID、匿名 ID、事件 ID 等常用查询维度增加索引。
- 后端已增加三张表对应的 entity、mapper 和 JSON TypeHandler。
- 新增 `npm run db:seed:sql`，可由当前 `assessment.config.json` 生成 `h5_assessment` 的 upsert SQL。

### 本地工具与文档

- 新增静态服务脚本，H5 默认运行地址为 `http://localhost:31743`。
- 新增配置契约检查，确保 JSON 配置和 JS fallback 同步。
- 新增后端冒烟脚本 `tools/smoke-backend.mjs`，覆盖 config、track 和 submit 三条核心接口。
- 冒烟脚本支持 `--verify-db` 参数，可在本机安装 MySQL CLI 后继续验证异步写库结果。
- README、架构、API 契约、配置契约、MySQL 说明和实现进度文档已同步当前 MVP 状态。

## 关键决策

- 当前 MVP 仍以 `apps/h5-prototype/assessment.config.json` 作为测评配置权威来源。
- `assessment.config.js` 只服务本地文件直开场景，不作为主要编辑入口。
- 后端读库失败时回退 JSON，保证没有本地 MySQL 的环境也能继续开发和演示。
- H5 与后端都避开常用端口：H5 使用 `31743`，后端使用 `31887`，降低本机端口冲突概率。
- 埋点和答卷写库采用异步方式，当前优先保证用户链路可用，后续再加强可靠性和重试机制。

## 验证记录

已完成的验证项：

- `npm run check` 通过。
- `apps/backend` 下 `mvn test` 通过。
- `git diff --check` 通过。
- `npm run smoke:backend` 针对 `http://localhost:31887` 通过。
- MySQL 不可用时，后端 config 与 submit 能回退到本地 JSON，H5 主流程不被阻断。
- 静态 H5 可通过 `http://localhost:31743` 跑通测评流程。
- `npm run db:seed:sql` 可输出 `h5_assessment` 的 upsert SQL。

未完成的验证项：

- `npm run smoke:backend -- --verify-db` 尚未在本机执行，原因是当前环境的 `PATH` 中没有可用的 `mysql` CLI。
- JSON TypeHandler 与 mapper 的真实 MySQL 集成测试还未沉淀为自动化 profile。

## 当前风险

- MySQL 写入链路已有代码路径和冒烟脚本，但缺少真实数据库环境下的自动化回归。
- `CREATE TABLE IF NOT EXISTS` 不会自动补齐旧表缺失的索引，旧开发库需要重建或手动补索引。
- 当前评分逻辑仍是 MVP 确定性规则，后续如果接入 AI 结果生成，需要重新约定结果字段和失败兜底策略。
- Knife4j API 文档尚未接入，接口说明目前主要依赖 `docs/API_CONTRACT.md`。

## 明日建议

1. 安装或配置本地 MySQL CLI，初始化 `ai_review_h5` 数据库。
2. 执行 `database/mysql/schema.sql`，再通过 `npm run --silent db:seed:sql | mysql -u root -p ai_review_h5` 写入测评配置。
3. 启动后端后运行 `npm run smoke:backend -- --verify-db`，确认 `track_event` 与 `assessment_record` 均能落库。
4. 确认测试库策略后，为 JSON TypeHandler、mapper 和异步写库增加可重复集成测试 profile。
5. 持久化链路稳定后，再接入 Knife4j，补齐可浏览的 API 文档。

## 继续开发入口

- 前端原型：`apps/h5-prototype/`
- 后端服务：`apps/backend/`
- 数据库脚本：`database/mysql/schema.sql`
- 配置契约：`docs/CONFIG_CONTRACT.md`
- API 契约：`docs/API_CONTRACT.md`
- 实现进度：`docs/implementation-progress.md`
