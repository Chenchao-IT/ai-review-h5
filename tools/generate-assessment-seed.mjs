import { readFile } from "node:fs/promises";

const configPath = new URL("../apps/h5-prototype/assessment.config.json", import.meta.url);
const config = JSON.parse(await readFile(configPath, "utf8"));

function sqlString(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "''");
}

const configJson = JSON.stringify(config);
const id = sqlString(config.id);
const title = sqlString(config.title);
const uiTheme = sqlString(config.uiTheme || "default");
const questionsConfig = sqlString(configJson);

const sql = `INSERT INTO h5_assessment (id, title, ui_theme, questions_config, status, is_deleted)
VALUES ('${id}', '${title}', '${uiTheme}', CAST('${questionsConfig}' AS JSON), 1, 0)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  ui_theme = VALUES(ui_theme),
  questions_config = VALUES(questions_config),
  status = VALUES(status),
  is_deleted = VALUES(is_deleted);
`;

process.stdout.write(sql);
