const ASSESSMENT_ID = "agile_revenue_diagnostic";
const LOCAL_CONFIG_URL = "assessment.config.json";
const DEFAULT_API_BASE_URL = "http://localhost:31887/api/v1";
const CONFIG_FETCH_TIMEOUT_MS = 800;
const API_POST_TIMEOUT_MS = 1200;
const ANONYMOUS_ID_KEY = "ai_review_h5_anonymous_id";

const screens = [...document.querySelectorAll(".screen")];
const terminalText = document.querySelector("#terminalText");
const progressFill = document.querySelector("#progressFill");
const questionCounter = document.querySelector("#questionCounter");
const questionCategory = document.querySelector("#questionCategory");
const questionTitle = document.querySelector("#questionTitle");
const optionList = document.querySelector("#optionList");
const bottomSheet = document.querySelector("#bottomSheet");
const sheetClose = document.querySelector("#sheetClose");
const sheetMeta = document.querySelector("#sheetMeta");
const sheetTitle = document.querySelector("#sheetTitle");
const sheetBody = document.querySelector("#sheetBody");

const apiBaseUrl = resolveApiBaseUrl();
const anonymousId = getAnonymousId();

let config;
let questions = [];
let nodeDetails = {};
let currentQuestion = 0;
let answers = [];
let terminalTimer;
let assessmentStartedAt = 0;
let submittedResult = null;

function resolveApiBaseUrl() {
  const params = new URLSearchParams(window.location.search);
  const configuredUrl =
    params.get("apiBaseUrl") || window.H5_API_BASE_URL || DEFAULT_API_BASE_URL;

  return configuredUrl.replace(/\/+$/, "");
}

function getAnonymousId() {
  const generatedId = `anon_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;

  try {
    const storedId = window.localStorage.getItem(ANONYMOUS_ID_KEY);

    if (storedId) {
      return storedId;
    }

    window.localStorage.setItem(ANONYMOUS_ID_KEY, generatedId);
  } catch (error) {
    return generatedId;
  }

  return generatedId;
}

async function fetchJson(url, options = {}, timeoutMs = CONFIG_FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

function unwrapApiResult(payload) {
  if (
    payload &&
    typeof payload === "object" &&
    Object.hasOwn(payload, "code") &&
    Object.hasOwn(payload, "data")
  ) {
    if (payload.code !== 200) {
      throw new Error(payload.message || "API request failed");
    }

    return payload.data;
  }

  return payload;
}

async function loadAssessmentConfig() {
  if (window.location.protocol === "file:" && window.assessmentConfig) {
    return window.assessmentConfig;
  }

  try {
    const apiPayload = await fetchJson(
      `${apiBaseUrl}/assessments/${encodeURIComponent(ASSESSMENT_ID)}/config`,
      {},
      CONFIG_FETCH_TIMEOUT_MS,
    );

    return validateConfig(unwrapApiResult(apiPayload));
  } catch (error) {
    console.warn("Backend config unavailable, falling back to local JSON.", error);
  }

  try {
    return validateConfig(await fetchJson(LOCAL_CONFIG_URL, {}, CONFIG_FETCH_TIMEOUT_MS));
  } catch (error) {
    console.warn("Local JSON config unavailable, falling back to JS config.", error);
  }

  if (window.assessmentConfig) {
    return window.assessmentConfig;
  }

  throw new Error("Assessment config is unavailable.");
}

function validateConfig(nextConfig) {
  if (!nextConfig || typeof nextConfig !== "object") {
    throw new Error("Assessment config must be an object.");
  }

  if (!Array.isArray(nextConfig.questions) || nextConfig.questions.length === 0) {
    throw new Error("Assessment config must include at least one question.");
  }

  nextConfig.questions.forEach((question, questionIndex) => {
    if (!question.title || !question.category) {
      throw new Error(`Question ${questionIndex} is missing title or category.`);
    }

    if (!Array.isArray(question.options) || question.options.length < 2) {
      throw new Error(`Question ${questionIndex} must include at least two options.`);
    }

    question.options.forEach((option, optionIndex) => {
      if (!option.label || !Number.isInteger(option.value)) {
        throw new Error(
          `Question ${questionIndex} option ${optionIndex} is missing label or integer value.`,
        );
      }
    });
  });

  if (!nextConfig.roadmapNodes || typeof nextConfig.roadmapNodes !== "object") {
    throw new Error("Assessment config must include roadmapNodes.");
  }

  return nextConfig;
}

function showScreen(name) {
  screens.forEach((screen) => {
    screen.classList.toggle("screen-active", screen.dataset.screen === name);
  });

  bottomSheet.classList.remove("open");
  bottomSheet.setAttribute("aria-hidden", "true");
  trackEvent("screen_view", { screen: name });

  if (name === "assessment") {
    currentQuestion = 0;
    answers = [];
    submittedResult = null;
    assessmentStartedAt = Date.now();
    renderQuestion();
    trackEvent("assessment_start", { questionCount: questions.length });
  }

  if (name === "results") {
    renderResults();
  }

  if (name === "landing") {
    typeTerminal();
  }

  if (name === "pricing") {
    trackEvent("pricing_open");
  }
}

function typeTerminal() {
  const output = [
    "$ audit --target sprint-system",
    "loading velocity ledger...",
    "mapping revenue leakage...",
    "status: diagnostic ready",
  ].join("\n");

  clearInterval(terminalTimer);
  terminalText.textContent = "";

  let index = 0;
  terminalTimer = setInterval(() => {
    terminalText.textContent = output.slice(0, index);
    index += 1;

    if (index > output.length) {
      clearInterval(terminalTimer);
    }
  }, 18);
}

function renderQuestion() {
  const question = questions[currentQuestion];
  const questionNumber = String(currentQuestion + 1).padStart(2, "0");
  const total = String(questions.length).padStart(2, "0");

  questionCounter.textContent = `[${questionNumber}/${total}]`;
  questionCategory.textContent = question.category;
  questionTitle.textContent = question.title;
  progressFill.style.width = `${(currentQuestion / questions.length) * 100}%`;
  optionList.innerHTML = "";

  question.options.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.className = "option-card";
    button.type = "button";
    button.textContent = option.label;
    button.addEventListener("click", () => selectOption(button, option, optionIndex));
    optionList.appendChild(button);
  });
}

function selectOption(button, option, optionIndex) {
  [...optionList.children].forEach((node) => {
    node.classList.remove("selected");
    node.disabled = true;
  });

  button.classList.add("selected");
  answers[currentQuestion] = {
    questionIndex: currentQuestion,
    value: option.value,
  };
  progressFill.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;

  trackEvent("answer_select", {
    questionIndex: currentQuestion,
    optionIndex,
    optionValue: option.value,
    category: questions[currentQuestion].category,
  });

  window.setTimeout(async () => {
    currentQuestion += 1;

    if (currentQuestion >= questions.length) {
      await submitAssessment();
      showScreen("results");
      return;
    }

    renderQuestion();
  }, 180);
}

async function submitAssessment() {
  const costTimeMs = assessmentStartedAt ? Date.now() - assessmentStartedAt : 0;
  const payload = {
    answers,
    costTimeMs,
  };

  trackEvent("assessment_submit", {
    answerCount: answers.length,
    costTimeMs,
  });

  try {
    const apiPayload = await fetchJson(
      `${apiBaseUrl}/assessments/${encodeURIComponent(ASSESSMENT_ID)}/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Anonymous-Id": anonymousId,
        },
        body: JSON.stringify(payload),
      },
      API_POST_TIMEOUT_MS,
    );

    submittedResult = unwrapApiResult(apiPayload);
  } catch (error) {
    console.warn("Backend submit unavailable, using local scoring.", error);
    submittedResult = buildLocalResult(costTimeMs);
  }
}

function buildLocalResult(costTimeMs = 0) {
  const score = calculateLocalScore();

  return {
    assessmentId: config.id || ASSESSMENT_ID,
    anonymousId,
    resultCode: resultCodeForScore(score),
    costTimeMs,
    scorecard: {
      score,
      status: statusForScore(score),
      metrics: metricsForScore(score),
      summary: summaryForScore(score),
    },
    roadmapNodes: nodeDetails,
  };
}

function calculateLocalScore() {
  return answers.length === questions.length
    ? Math.round(answers.reduce((sum, answer) => sum + answer.value, 0) / answers.length)
    : 58;
}

function metricsForScore(score) {
  return {
    deliveryDrag: Math.max(8, 100 - score),
    discoveryGap: Math.max(6, Math.round((92 - score) * 0.85)),
    monetizationLagWeeks: Math.max(1, Math.round((100 - score) / 12)),
    roadmapConfidence: Math.min(96, Math.max(38, score + 8)),
  };
}

function statusForScore(score) {
  if (score >= 76) {
    return "OPTIMIZED";
  }

  if (score >= 55) {
    return "AT RISK";
  }

  return "CRITICAL";
}

function resultCodeForScore(score) {
  if (score >= 76) {
    return "OPTIMIZED_OPERATOR";
  }

  if (score >= 55) {
    return "REVENUE_LEAKAGE_RISK";
  }

  return "CRITICAL_DELIVERY_DRAG";
}

function summaryForScore(score) {
  if (score >= 76) {
    return "Delivery signals and revenue decisions are connected enough to package the roadmap quickly.";
  }

  if (score >= 55) {
    return "The team has useful delivery signals, but revenue assumptions still leak between discovery and execution.";
  }

  return "Sprint execution is detached from monetization signals and needs a tighter operating model.";
}

function renderResults() {
  const result = submittedResult || buildLocalResult();
  const scorecard = result.scorecard || result;
  const score = toNumber(scorecard.score || result.score, calculateLocalScore());
  const metrics = scorecard.metrics || metricsForScore(score);

  animateNumber("#maturityScore", score, "");
  animateNumber("#metricDrag", toNumber(metrics.deliveryDrag, 100 - score), "%");
  animateNumber("#metricDiscovery", toNumber(metrics.discoveryGap, 0), "%");
  animateNumber("#metricRevenue", toNumber(metrics.monetizationLagWeeks, 1), " W");
  animateNumber("#metricConfidence", toNumber(metrics.roadmapConfidence, score), "%");

  document.querySelector("#scoreStatus").textContent =
    scorecard.status || statusForScore(score);

  const circumference = 427;
  document.querySelector("#scoreRing").style.strokeDashoffset =
    circumference - (circumference * score) / 100;

  trackEvent("result_view", {
    score,
    resultCode: result.resultCode || resultCodeForScore(score),
  });
}

function toNumber(value, fallback) {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

function animateNumber(selector, target, suffix) {
  const element = document.querySelector(selector);
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 24));

  const timer = setInterval(() => {
    current = Math.min(target, current + step);
    element.textContent = `${current}${suffix}`;

    if (current >= target) {
      clearInterval(timer);
    }
  }, 18);
}

function trackEvent(eventId, properties = {}) {
  if (!config) {
    return;
  }

  fetchJson(
    `${apiBaseUrl}/track/report`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Anonymous-Id": anonymousId,
      },
      body: JSON.stringify({
        eventId,
        pageId: config.pageId || config.id || ASSESSMENT_ID,
        clientTimestamp: Date.now(),
        properties,
      }),
    },
    API_POST_TIMEOUT_MS,
  ).catch(() => {
    // Tracking must never block the H5 experience.
  });
}

function handleDocumentClick(event) {
  const goTarget = event.target.closest("[data-go]");
  const start = event.target.closest("[data-start]");
  const node = event.target.closest("[data-node]");

  if (start) {
    showScreen("assessment");
  }

  if (goTarget) {
    showScreen(goTarget.dataset.go);
  }

  if (node) {
    const detail = nodeDetails[node.dataset.node];

    if (!detail) {
      return;
    }

    sheetMeta.textContent = detail.meta;
    sheetTitle.textContent = detail.title;
    sheetBody.textContent = detail.body;
    bottomSheet.classList.add("open");
    bottomSheet.setAttribute("aria-hidden", "false");
    trackEvent("timeline_node_open", { nodeId: node.dataset.node });
  }
}

function renderFatalError(error) {
  clearInterval(terminalTimer);
  terminalText.textContent = [
    "config load failed",
    error.message,
    "run npm start or start the backend API",
  ].join("\n");

  document.querySelectorAll("[data-start]").forEach((button) => {
    button.disabled = true;
  });
}

async function initialize() {
  typeTerminal();

  try {
    config = validateConfig(await loadAssessmentConfig());
    questions = config.questions;
    nodeDetails = config.roadmapNodes;
  } catch (error) {
    renderFatalError(error);
    return;
  }

  document.addEventListener("click", handleDocumentClick);
  sheetClose.addEventListener("click", () => {
    bottomSheet.classList.remove("open");
    bottomSheet.setAttribute("aria-hidden", "true");
  });

  trackEvent("page_view", { screen: "landing" });
}

initialize();
