export type ServiceId = "web" | "worker" | "nightly-sync";
export type Status = "Running" | "Building" | "Deployed" | "Failed" | "Rolled back";
export type StepName = "Build" | "Predeploy" | "Deploy";
export type StepState = "Succeeded" | "Failed" | "Running" | "Waiting";
export type LogLevel = "info" | "error";

export type Step = {
  name: StepName;
  seconds: number;
  state: StepState;
};

export type Deploy = {
  version: string;
  sha: string;
  status: Status;
  when: string;
  steps: Step[];
};

export type LogEntry = {
  id: string;
  time: string;
  service: ServiceId;
  level: LogLevel;
  message: string;
};

export type Service = {
  id: ServiceId;
  kind: "Web" | "Worker" | "Job";
  status: Status;
  instances: number | null;
  port: number | null;
  schedule: string;
};

export const APP = {
  name: "storefront-api",
  repo: "sample-org/storefront",
  branch: "main",
  host: "web.sample.internal",
} as const;

export const SERVICES: Service[] = [
  { id: "web", kind: "Web", status: "Running", instances: 4, port: 8080, schedule: "" },
  { id: "worker", kind: "Worker", status: "Running", instances: 2, port: null, schedule: "" },
  {
    id: "nightly-sync",
    kind: "Job",
    status: "Deployed",
    instances: null,
    port: null,
    schedule: "every day at 07:00 UTC",
  },
];

function steps(build: number, predeploy: number, deploy: number, deployState: StepState = "Succeeded"): Step[] {
  return [
    { name: "Build", seconds: build, state: deployState === "Waiting" ? "Waiting" : "Succeeded" },
    { name: "Predeploy", seconds: predeploy, state: "Succeeded" },
    { name: "Deploy", seconds: deploy, state: deployState },
  ];
}

export const INITIAL_DEPLOYS: Deploy[] = [
  { version: "v14", sha: "a41f9c2", status: "Deployed", when: "Today 09:14", steps: steps(58, 7, 29) },
  { version: "v13", sha: "e09d51f", status: "Deployed", when: "Today 07:02", steps: steps(54, 6, 26) },
  { version: "v12", sha: "3b77a10", status: "Failed", when: "Yesterday 18:40", steps: steps(61, 8, 12, "Failed") },
  { version: "v11", sha: "d4c18e6", status: "Deployed", when: "Yesterday 11:05", steps: steps(49, 5, 24) },
  { version: "v10", sha: "c91a2b4", status: "Deployed", when: "Mon 16:22", steps: steps(52, 6, 31) },
];

export const EXTRA_SHAS = ["b7e20a8", "f13c904", "8aa10de", "91cf337", "6e5b218"] as const;

export function cloneDeploys(): Deploy[] {
  return INITIAL_DEPLOYS.map((deploy) => ({
    ...deploy,
    steps: deploy.steps.map((step) => ({ ...step })),
  }));
}

export function serviceDetail(service: Service): string {
  if (service.kind === "Job") return `Job, ${service.schedule}`;
  if (service.port) return `${service.kind}, ${service.instances} instances, port ${service.port}`;
  return `${service.kind}, ${service.instances} instances`;
}

export function canRollback(deploy: Deploy, currentVersion: string): boolean {
  if (deploy.version === currentVersion) return false;
  if (deploy.status === "Failed" || deploy.status === "Building") return false;
  return deploy.status === "Deployed" || deploy.status === "Rolled back";
}

export function deploySummary(deploy: Deploy): string {
  return deploy.steps.map((step) => `${step.name} ${step.seconds}s`).join(", ");
}

function entry(id: string, time: string, service: ServiceId, level: LogLevel, message: string): LogEntry {
  return { id, time, service, level, message };
}

const LOGS: Record<string, LogEntry[]> = {
  v14: [
    entry("v14-1", "09:14:11", "web", "info", "GET /catalog 200 18ms"),
    entry("v14-2", "09:14:12", "web", "info", "GET /products/coat 200 22ms"),
    entry("v14-3", "09:14:13", "worker", "info", "picked up 1 order message"),
    entry("v14-4", "09:14:14", "web", "info", "POST /cart 201 44ms"),
    entry("v14-5", "09:14:15", "nightly-sync", "info", "sync started"),
    entry("v14-6", "09:14:16", "worker", "info", "acked order message in 12ms"),
    entry("v14-7", "09:14:18", "web", "info", "GET /cart 200 11ms"),
    entry("v14-8", "09:14:19", "worker", "info", "resized 3 images"),
    entry("v14-9", "09:14:21", "web", "info", "GET /health 200 4ms"),
    entry("v14-10", "09:14:22", "nightly-sync", "info", "sync wrote 128 rows"),
  ],
  v13: [
    entry("v13-1", "07:02:03", "web", "info", "GET /catalog 200 16ms"),
    entry("v13-2", "07:02:04", "web", "info", "POST /cart 201 39ms"),
    entry("v13-3", "07:02:06", "worker", "info", "picked up 1 order message"),
    entry("v13-4", "07:02:07", "worker", "info", "acked order message in 9ms"),
    entry("v13-5", "07:02:08", "web", "info", "GET /orders/1042 200 19ms"),
    entry("v13-6", "07:02:10", "nightly-sync", "info", "sync started"),
    entry("v13-7", "07:02:14", "nightly-sync", "info", "sync finished"),
    entry("v13-8", "07:02:15", "web", "info", "GET /health 200 3ms"),
  ],
  v12: [
    entry("v12-1", "18:40:01", "web", "info", "POST /checkout 200 90ms"),
    entry("v12-2", "18:40:02", "web", "info", "GET /catalog 200 21ms"),
    entry("v12-3", "18:40:04", "worker", "info", "picked up 1 order message"),
    entry("v12-4", "18:40:06", "web", "error", "GET /health 503 8002ms"),
    entry("v12-5", "18:40:08", "web", "error", "ready check failed after 30s"),
    entry("v12-6", "18:40:09", "worker", "error", "worker exited before the first ack"),
    entry("v12-7", "18:41:01", "nightly-sync", "info", "sync started"),
  ],
  v11: [
    entry("v11-1", "11:05:02", "web", "info", "GET /catalog 200 20ms"),
    entry("v11-2", "11:05:04", "web", "info", "POST /cart 201 31ms"),
    entry("v11-3", "11:05:06", "worker", "info", "picked up 2 order messages"),
    entry("v11-4", "11:05:08", "worker", "info", "acked order message in 14ms"),
    entry("v11-5", "11:05:11", "nightly-sync", "info", "sync finished"),
    entry("v11-6", "11:05:12", "web", "info", "GET /health 200 5ms"),
  ],
  v10: [
    entry("v10-1", "16:22:01", "web", "info", "GET /catalog 200 24ms"),
    entry("v10-2", "16:22:03", "web", "info", "GET /cart 200 13ms"),
    entry("v10-3", "16:22:05", "worker", "info", "resized 1 image"),
    entry("v10-4", "16:22:08", "worker", "info", "sent receipt mail"),
    entry("v10-5", "16:22:10", "nightly-sync", "info", "sync wrote 96 rows"),
    entry("v10-6", "16:22:12", "web", "info", "GET /health 200 4ms"),
  ],
};

export function logsFor(version: string): LogEntry[] {
  return LOGS[version] ?? [];
}

const LIVE_TEMPLATES: { service: ServiceId; level: LogLevel; message: string }[] = [
  { service: "web", level: "info", message: "GET /catalog 200 17ms" },
  { service: "web", level: "info", message: "GET /products/linen 200 28ms" },
  { service: "web", level: "info", message: "POST /cart 201 36ms" },
  { service: "web", level: "info", message: "GET /health 200 4ms" },
  { service: "worker", level: "info", message: "picked up 1 order message" },
  { service: "worker", level: "info", message: "acked order message in 11ms" },
  { service: "worker", level: "info", message: "resized 2 images" },
  { service: "web", level: "info", message: "GET /search 200 33ms" },
  { service: "nightly-sync", level: "info", message: "sync idle" },
  { service: "web", level: "info", message: "POST /orders/1048/notes 201 15ms" },
  { service: "worker", level: "info", message: "sent receipt mail" },
  { service: "web", level: "info", message: "GET /cart 200 9ms" },
];

let liveSerial = 0;

export function makeLiveLine(index: number): LogEntry {
  const template = LIVE_TEMPLATES[index % LIVE_TEMPLATES.length];
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  liveSerial += 1;
  return {
    id: `live-${liveSerial}`,
    time: `${hh}:${mm}:${ss}`,
    service: template.service,
    level: template.level,
    message: template.message,
  };
}
