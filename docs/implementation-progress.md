# 实现进度

本文档记录具体实现检查点，以便代码、契约与规划文档保持一致。

## 2026-05-02：JSON 配置与 API 对接

### 范围

- 将当前测评内容迁移到 JSON 契约文件。
- 保持静态 H5 原型可通过本地回退正常运行。
- 使 Spring Boot API 返回真实测评配置，而非空 mock。
- 按契约向后端提交答案，并返回确定性的 scorecard 载荷。
- 增加轻量异步埋点管线；数据库持久化为后续后端步骤。

### 决策

- `apps/h5-prototype/assessment.config.json` 为 H5 渲染器当前 MVP 配置源。
- `assessment.config.js` 仅作兼容：直接从文件系统打开原型时使用。
- 本地开发时后端读取同一份前端 JSON，在接入 MySQL 测评前保持单一可编辑配置源。
- MyBatis-Plus、MySQL 写入与 Knife4j 仍计划在 API 流程可跑通后的 Sprint 1 后端工作中完成。

### 当前状态

- 基于文件的 MVP 已完成。

### 验证

- `npm run check` 通过。
- `apps/backend` 下 `mvn test` 通过。
- 因在 `8080` 上已有旧本地 Java 进程，API 冒烟测试针对临时后端 `http://localhost:8081` 通过。
- 已验证端点：
  - `GET /api/v1/assessments/agile_revenue_diagnostic/config`
  - `POST /api/v1/assessments/agile_revenue_diagnostic/submit`
  - `POST /api/v1/track/report`

### 后续

- 继续推进 MySQL 持久化层。

## 2026-05-02：非常用端口与 MySQL 持久化层

### 范围

- H5 默认端口由 `5173` 调整为 `31743`。
- 后端默认端口由 `8080` 调整为 `31887`。
- 增加 MyBatis-Plus 与 MySQL 驱动。
- 为三张 MVP 表增加 entity / mapper / type-handler 层。
- 在保持本地开发 JSON 回退的前提下尝试 MySQL 持久化。
- 根据当前 JSON 配置生成 `h5_assessment` 的种子 SQL。

### 当前状态

- 编译期与回退运行时校验已完成。

### 验证

- `npm run check` 通过。
- `apps/backend` 下 `mvn test` 通过。
- MySQL 不可用时，后端在 `http://localhost:31887` 冒烟通过；配置与提交回退到 JSON，约 1.3 秒内完成，而非默认 30 秒 JDBC 超时。
- 静态 H5 在 `http://localhost:31743` 冒烟通过。
- `npm run db:seed:sql` 输出 `h5_assessment` 的 upsert 语句。

### 下一后端步骤

- 为 JSON TypeHandler 与 mapper 持久化增加集成测试。
- 持久化契约稳定后补充 Knife4j API 文档。

## 2026-05-02：MySQL 持久化收尾计划

### 范围

- 使 `database/mysql/schema.sql` 在本地开发可重复执行。
- 保持当前种子流程为将原型测评写入 `h5_assessment` 的权威来源。
- 增加后端冒烟脚本，验证三个 MVP API 端点。
- 当本机 `mysql` 客户端与数据库可用时，冒烟脚本可选验证 MySQL 写入。

### 执行顺序

1. 更新 DDL 幂等性与索引。
2. 在 `tools/` 下增加零依赖冒烟脚本。
3. 将冒烟脚本挂到 `package.json`。
4. 运行静态检查、后端编译与 API 冒烟校验。
5. 记录已验证项与仍需要真实 MySQL 集成测试环境的部分。

### 验收标准

- `npm run check` 通过。
- `apps/backend` 下 `mvn test` 通过。
- `npm run smoke:backend` 针对 `http://localhost:31887` 验证 config、埋点与 submit 端点。
- 使用 `npm run smoke:backend -- --verify-db` 时，同一冒烟脚本可确认其生成的匿名 ID 对应的 `track_event` 与 `assessment_record` 行。

### 当前状态

- DDL、种子 SQL 生成与 API 冒烟校验已完成。
- MySQL 行级验证已就绪，但本环境未执行：因 `mysql` CLI 未在 `PATH` 中安装。

### 验证

- `npm run check` 通过。
- `apps/backend` 下 `mvn test` 通过。
- `git diff --check` 通过。
- `npm run smoke:backend` 针对 `http://localhost:31887` 通过。

### 下一后端步骤

- 安装/配置本地 MySQL 客户端并运行 `npm run smoke:backend -- --verify-db`。
- 选定测试库策略后，增加可重复的集成测试 profile。
