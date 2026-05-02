import { execFileSync } from "node:child_process";

const API_BASE_URL = (process.env.API_BASE_URL || "http://localhost:31887/api/v1").replace(
  /\/+$/,
  "",
);
const ASSESSMENT_ID = process.env.ASSESSMENT_ID || "agile_revenue_diagnostic";
const VERIFY_DB = process.argv.includes("--verify-db") || process.env.SMOKE_VERIFY_DB === "1";
const anonymousId = `anon_smoke_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function requestJson(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
    });
    const payload = await response.json();

    assert(response.ok, `HTTP ${response.status}: ${JSON.stringify(payload)}`);
    assert(payload.code === 200, `Unexpected API code: ${JSON.stringify(payload)}`);

    return payload.data;
  } finally {
    clearTimeout(timer);
  }
}

function mysqlArgs(sql) {
  const args = [
    `--host=${process.env.MYSQL_HOST || "localhost"}`,
    `--port=${process.env.MYSQL_PORT || "3306"}`,
    `--user=${process.env.MYSQL_USERNAME || "root"}`,
    "--batch",
    "--skip-column-names",
    "--execute",
    sql,
    process.env.MYSQL_DATABASE || "ai_review_h5",
  ];

  if (process.env.MYSQL_PASSWORD) {
    args.splice(3, 0, `--password=${process.env.MYSQL_PASSWORD}`);
  }

  return args;
}

function sqlString(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "''");
}

function queryMysqlCount(sql) {
  let output;

  try {
    output = execFileSync("mysql", mysqlArgs(sql), {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error("mysql CLI was not found. Install MySQL client or run without --verify-db.");
    }

    throw error;
  }

  return Number(output);
}

async function waitForMysqlCount(label, sql) {
  const startedAt = Date.now();
  let lastCount = 0;

  while (Date.now() - startedAt < 7000) {
    lastCount = queryMysqlCount(sql);

    if (lastCount > 0) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`${label} was not found in MySQL after async write wait.`);
}

async function main() {
  const config = await requestJson(
    `/assessments/${encodeURIComponent(ASSESSMENT_ID)}/config`,
  );

  assert(config.id === ASSESSMENT_ID, "Config id mismatch.");
  assert(Array.isArray(config.questions) && config.questions.length > 0, "Config questions missing.");
  assert(config.roadmapNodes && typeof config.roadmapNodes === "object", "Config roadmap missing.");

  await requestJson("/track/report", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Anonymous-Id": anonymousId,
    },
    body: JSON.stringify({
      eventId: "smoke_track",
      pageId: ASSESSMENT_ID,
      clientTimestamp: Date.now(),
      properties: {
        source: "tools/smoke-backend.mjs",
      },
    }),
  });

  const submitResult = await requestJson(
    `/assessments/${encodeURIComponent(ASSESSMENT_ID)}/submit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Anonymous-Id": anonymousId,
      },
      body: JSON.stringify({
        answers: [
          { questionIndex: 0, value: 78 },
          { questionIndex: 1, value: 84 },
          { questionIndex: 2, value: 88 },
          { questionIndex: 3, value: 90 },
          { questionIndex: 4, value: 92 },
        ],
        costTimeMs: 86000,
      }),
    },
  );

  assert(submitResult.scorecard?.score === 86, "Submit score mismatch.");
  assert(submitResult.resultCode === "OPTIMIZED_OPERATOR", "Submit resultCode mismatch.");

  if (VERIFY_DB) {
    const escapedAnonymousId = sqlString(anonymousId);

    await waitForMysqlCount(
      "track_event",
      `SELECT COUNT(*) FROM track_event WHERE anonymous_id = '${escapedAnonymousId}' AND event_id = 'smoke_track';`,
    );
    await waitForMysqlCount(
      "assessment_record",
      `SELECT COUNT(*) FROM assessment_record WHERE anonymous_id = '${escapedAnonymousId}' AND assessment_id = '${sqlString(ASSESSMENT_ID)}';`,
    );
  }

  console.log(
    VERIFY_DB
      ? `Backend smoke passed with MySQL verification. anonymousId=${anonymousId}`
      : `Backend smoke passed. anonymousId=${anonymousId}`,
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
