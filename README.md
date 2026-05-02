# ai-review-h5

本项目用于构建一个可配置的互动测评 H5 平台。目标是让用户通过简单配置快速生成具备动态渲染、复杂评分逻辑和结果页展示能力的 H5 页面，适用于 MBTI、五行人格、商业诊断等测评场景。

## 当前状态

仓库当前包含一个用于第一轮验证的标准化静态 H5 MVP：

- 落地页
- 五题诊断测评
- 自动计算的结果记分卡
- 横向路线图时间轴
- 价格与升级页
- 基于 JSON 的测评配置，并保留直接打开文件时可用的 JS 兼容配置
- Spring Boot API，已返回真实配置和确定性的 scorecard 数据

原型遵循 `docs/product/design.md` 中定义的视觉方向：深色科技背景、锐利边缘、荧光绿动作按钮、橙色警示状态和高密度路线图界面。

## 目录结构

```text
apps/h5-prototype/          静态 H5 原型
apps/backend/               Spring Boot 后端 MVP
database/mysql/             MySQL 建表与说明文件
docs/product/               产品路线图与视觉设计文档
docs/backend/               后端实现说明
tools/                      本地开发工具脚本
```

## 本地运行

可以直接用浏览器打开 `apps/h5-prototype/index.html` 使用兼容 fallback，也可以启动本地静态服务以验证 JSON/API 链路：

```bash
npm start
```

然后打开：

```text
http://localhost:31743
```

当前静态 MVP 不需要安装额外 npm 依赖。后端运行时，H5 会优先请求 `http://localhost:31887/api/v1`，并校验返回配置；如果 API 不可用或返回旧配置，则回退到 `assessment.config.json`。

## 后端 MVP

Spring Boot 后端位于 `apps/backend`。

```bash
cd apps/backend
mvn spring-boot:run
```

后端默认监听：

```text
http://localhost:31887
```

已暴露接口：

- `GET /api/v1/assessments/{assessmentId}/config`
- `POST /api/v1/track/report`
- `POST /api/v1/assessments/{assessmentId}/submit`

当前后端行为：

- 优先读取 MySQL `h5_assessment`，失败或无数据时回退到 `apps/h5-prototype/assessment.config.json`。
- 根据用户提交的答卷分值返回 scorecard。
- MySQL 可用时，异步写入 `track_event` 和 `assessment_record`。
- MySQL 暂不可用时，H5 主流程仍可运行。

## MySQL 持久化

创建数据库、建表并导入当前测评配置：

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ai_review_h5 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
mysql -u root -p ai_review_h5 < database/mysql/schema.sql
npm run --silent db:seed:sql | mysql -u root -p ai_review_h5
```

`schema.sql` 使用 `CREATE TABLE IF NOT EXISTS`，适合全新本地环境重复执行。如果是旧的本地开发库，并且需要新增索引，建议重建开发库或手动补索引。

按需配置环境变量：

```bash
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=ai_review_h5
MYSQL_USERNAME=root
MYSQL_PASSWORD=
APP_BACKEND_PORT=31887
```

## 质量检查

前端与工具脚本检查：

```bash
npm run check
```

后端编译检查：

```bash
cd apps/backend
mvn test
```

后端 API smoke 检查。运行前需要确保后端已在 `31887` 端口启动：

```bash
npm run smoke:backend
```

如果还需要验证异步写库是否落入 MySQL：

```bash
npm run smoke:backend -- --verify-db
```

数据库验证模式要求本机 `PATH` 中可访问 `mysql` CLI。

## 项目方向

当前原型已经验证了用户侧 H5 体验、第一版 JSON/API 链路和初始 MySQL 持久化层。当前工程重点是让数据库初始化可重复、让 API smoke 检查覆盖核心链路，并为后续集成测试与管理后台打基础。

相关文档：

- `docs/ARCHITECTURE.md`
- `docs/PROJECT_STANDARD.md`
- `docs/API_CONTRACT.md`
- `docs/CONFIG_CONTRACT.md`
- `docs/development-summary-2026-05-02.md`
- `docs/product/roadmap.md`
