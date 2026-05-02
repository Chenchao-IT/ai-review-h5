window.assessmentConfig = {
  id: "agile_revenue_diagnostic",
  title: "Agile Revenue Diagnostic",
  pageId: "agile_revenue_diagnostic",
  uiTheme: "default",
  questions: [
    {
      category: "FLOW",
      title: "How often does committed sprint scope ship unchanged?",
      options: [
        { label: "Rarely. Scope churn is normal.", value: 18 },
        { label: "Sometimes, with heavy PM intervention.", value: 45 },
        { label: "Usually. Exceptions are visible early.", value: 78 },
      ],
    },
    {
      category: "DISCOVERY",
      title: "Where do revenue assumptions enter delivery planning?",
      options: [
        { label: "After launch, during sales feedback.", value: 22 },
        { label: "In roadmap reviews, but not sprint rituals.", value: 52 },
        { label: "Before build, with owners and signals.", value: 84 },
      ],
    },
    {
      category: "SIGNALS",
      title: "Which metric can engineering inspect during execution?",
      options: [
        { label: "Mostly story points and burndown.", value: 30 },
        { label: "Feature usage after release.", value: 58 },
        { label: "Activation, conversion, and revenue impact.", value: 88 },
      ],
    },
    {
      category: "MONETIZATION",
      title: "How quickly can a validated feature become a paid package?",
      options: [
        { label: "One quarter or longer.", value: 25 },
        { label: "Four to six weeks.", value: 61 },
        { label: "Inside two sprints.", value: 90 },
      ],
    },
    {
      category: "OPERATING MODEL",
      title: "Who owns roadmap tradeoffs when revenue and velocity conflict?",
      options: [
        { label: "Leadership escalates case by case.", value: 35 },
        { label: "Product mediates with loose principles.", value: 63 },
        { label: "A clear decision model resolves it.", value: 92 },
      ],
    },
  ],
  roadmapNodes: {
    instrumentation: {
      meta: "SPRINT 01 / DEV",
      title: "Event Taxonomy",
      body: "Define page_view, assessment_start, answer_select, result_view, timeline_open, and export_click. Ship the schema before optimizing visuals.",
    },
    pricing: {
      meta: "SPRINT 01 / MONEY",
      title: "Export Paywall",
      body: "Keep the diagnostic free, then gate PDF export and benchmark detail behind the paid operator tier.",
    },
    scoring: {
      meta: "SPRINT 02 / DEV",
      title: "Scoring Engine",
      body: "Replace static result copy with weighted dimensions for flow, discovery, signal quality, monetization, and operating model.",
    },
    dashboard: {
      meta: "SPRINT 02 / DEV",
      title: "Ops Dashboard",
      body: "Expose completion rate, result distribution, export intent, and dropoff by question. Keep this internal until signal volume is stable.",
    },
    lead: {
      meta: "SPRINT 03 / MONEY",
      title: "Lead Capture",
      body: "Ask for work email only after the scorecard is visible. Attach score and top leakage source to the lead payload.",
    },
    sales: {
      meta: "SPRINT 03 / MONEY",
      title: "Sales Trigger",
      body: "Route critical scores with high export intent to founder-led sales. Include the generated roadmap as the meeting agenda.",
    },
  },
};
