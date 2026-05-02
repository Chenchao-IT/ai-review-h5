# MySQL 配置说明

后端面向 MySQL 8.0+，测评配置、原始答卷与埋点属性等使用 JSON 列存储。

## 本地初始化

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ai_review_h5 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
mysql -u root -p ai_review_h5 < database/mysql/schema.sql
npm run --silent db:seed:sql | mysql -u root -p ai_review_h5
```

`schema.sql` 使用 `CREATE TABLE IF NOT EXISTS`，可重复执行。若表是在新增索引之前建的，请重建本地开发库，或手动补上对应索引。

## 校验

在默认端口 `31887` 启动后端后执行：

```bash
npm run smoke:backend
```

若本机已安装 MySQL 客户端且数据库已完成初始化，可同时校验写入：

```bash
npm run smoke:backend -- --verify-db
```

数据库校验会确认冒烟脚本生成的匿名 ID 是否出现在：

- `track_event`
- `assessment_record`
