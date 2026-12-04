export const modules = ["Issues", "Vulnerabilities", "Attack Paths", "Inventory", "Compliance"] as const;
export type Module = typeof modules[number];
export type Facet = "signal" | "context" | "related" | "steps" | "owner";

type Asset = "demo-backend" | "demo-frontend" | "sync-worker" | "staging-api" | "web-gateway" | "app-storage";

export type Item = {
  id: string;
  score: number;
  title: string;
  asset: Asset;
  signal: string;
  context: string;
  related: string;
  owner: string;
  steps: string[];
};

type Option = { label: string; node: string; heading: string; description: string };
type ModuleView = {
  menu: string;
  initial: Facet;
  reviewLink: string;
  previewLabel: string;
  previewNote: string;
  options: Record<Facet, Option>;
  items: Item[];
};

export const views: Record<Module, ModuleView> = {
  Issues: {
    menu: "Issue options", initial: "steps", reviewLink: "Inspect proposed fix",
    previewLabel: "Preview resolution", previewNote: "Re-scan the deployed workload before closing the issue.",
    options: {
      signal: { label: "Signals", node: "Signals", heading: "Why this issue matters", description: "Investigate the evidence behind the finding." },
      context: { label: "Exposure", node: "Internet", heading: "Trace the exposure", description: "Check where the selected workload is reachable." },
      related: { label: "Blast radius", node: "Resources", heading: "Understand the impact", description: "Review the resources associated with this finding." },
      steps: { label: "Fix", node: "Fix", heading: "Remediation workflow", description: "Inspect the proposed remediation, step by step." },
      owner: { label: "References", node: "Owner", heading: "Ownership & references", description: "Keep ownership and external work in context." },
    },
    items: [
      { id: "SUB-4011", score: 60, title: "Backend image contains a vulnerable TLS library", asset: "demo-backend", signal: "1 dependency scan finding", context: "Public HTTPS gateway routes to the API", related: "demo-backend runs backend:v1.4", owner: "Platform", steps: ["Update the TLS dependency in demo/api", "Build and scan a new backend image", "Deploy the new image and verify it’s running"] },
      { id: "SUB-4012", score: 47, title: "Public workload needs exposure review", asset: "demo-frontend", signal: "4 related signals", context: "Public web endpoint", related: "Frontend service and gateway", owner: "Web", steps: ["Review public ingress", "Confirm required routes", "Verify network policy"] },
      { id: "SUB-4013", score: 29, title: "Untracked container images", asset: "sync-worker", signal: "11 resources", context: "Internal worker", related: "Worker image and scheduled job", owner: "Infrastructure", steps: ["Locate image source", "Connect image metadata", "Confirm inventory coverage"] },
    ],
  },
  Vulnerabilities: {
    menu: "Vulnerability options", initial: "steps", reviewLink: "Inspect patch plan",
    previewLabel: "Preview patch review", previewNote: "Confirm the package versions in the rebuilt image before marking the finding resolved.",
    options: {
      signal: { label: "Package evidence", node: "Packages", heading: "Package findings", description: "Read the dependency scan for the selected image." },
      context: { label: "Image source", node: "Image", heading: "Image under review", description: "Identify which image supplied the flagged packages." },
      related: { label: "Affected workloads", node: "Workloads", heading: "Workloads using this image", description: "See where the flagged component is deployed." },
      steps: { label: "Patch plan", node: "Patch plan", heading: "Patch review workflow", description: "Review the update, rebuild, and verification steps." },
      owner: { label: "Owner", node: "Owner", heading: "Patch coordination", description: "Find the team responsible for verifying this update." },
    },
    items: [
      { id: "VUL-101", score: 60, title: "Vulnerable TLS library", asset: "demo-backend", signal: "Flagged in backend:v1.4", context: "Container image backend:v1.4", related: "demo-backend API container", owner: "Platform", steps: ["Review the TLS library finding", "Select a verified patched version", "Scan the rebuilt backend image"] },
      { id: "VUL-102", score: 35, title: "Outdated base image", asset: "demo-frontend", signal: "8 related scan findings", context: "Frontend base image", related: "Web deployment", owner: "Web", steps: ["Review available base images", "Update the image pin", "Rebuild and scan"] },
      { id: "VUL-103", score: 24, title: "Worker dependency scan is out of date", asset: "sync-worker", signal: "Last scan predates deployment", context: "Worker image", related: "Nightly sync job", owner: "Infrastructure", steps: ["Confirm the deployed image digest", "Refresh the dependency scan", "Compare the scan with the active deployment"] },
    ],
  },
  "Attack Paths": {
    menu: "Path options", initial: "steps", reviewLink: "Review safeguards",
    previewLabel: "Preview mitigation review", previewNote: "Refresh the graph and check the remaining exposure after an approved change.",
    options: {
      signal: { label: "Evidence", node: "Evidence", heading: "Evidence for this path", description: "Inspect the observations behind this modeled exposure." },
      context: { label: "Boundary", node: "Boundary", heading: "Boundary under review", description: "Identify the access boundary that needs an owner’s review." },
      related: { label: "Resources", node: "Resources", heading: "Resources in scope", description: "See which parts of the sample environment belong in this review." },
      steps: { label: "Mitigation", node: "Mitigation", heading: "Mitigation review", description: "Review the existing safeguards and the team’s proposed checks." },
      owner: { label: "Owner", node: "Owner", heading: "Mitigation owner", description: "Find the team coordinating changes to this boundary." },
    },
    items: [
      { id: "PATH-01", score: 70, title: "Internet-facing workload with data access", asset: "demo-backend", signal: "4 connected resources", context: "Public service boundary", related: "API service and application storage", owner: "Infrastructure", steps: ["Review the intended exposure", "Confirm the service role with its owner", "Validate the resulting graph"] },
      { id: "PATH-02", score: 43, title: "Worker access extends beyond its job scope", asset: "sync-worker", signal: "Role assignment flagged for review", context: "Worker service boundary", related: "Sync job and its service role", owner: "Platform", steps: ["Confirm the job’s required access", "Review the role scope with its owner", "Record the approved permissions"] },
      { id: "PATH-03", score: 31, title: "Staging service shares a production boundary", asset: "staging-api", signal: "Environment tags differ", context: "Staging and production", related: "Staging API and shared service group", owner: "Infrastructure", steps: ["Check environment ownership", "Confirm the intended separation", "Review the updated resource inventory"] },
    ],
  },
  Inventory: {
    menu: "Asset options", initial: "signal", reviewLink: "Review asset record",
    previewLabel: "Preview inventory review", previewNote: "Confirm the inventory record against the next synchronized snapshot.",
    options: {
      signal: { label: "Overview", node: "Overview", heading: "Asset overview", description: "Inspect the resource type recorded in the sample inventory." },
      context: { label: "Deployment", node: "Deployment", heading: "Deployment context", description: "Locate the asset in its environment." },
      related: { label: "Relationships", node: "Links", heading: "Connected resources", description: "Review the neighboring resources associated with this asset." },
      steps: { label: "Verification", node: "Verify", heading: "Verify asset metadata", description: "Check the source, ownership, and coverage of this record." },
      owner: { label: "Ownership", node: "Owner", heading: "Asset ownership", description: "Identify the team accountable for the resource record." },
    },
    items: [
      { id: "ASSET-01", score: 29, title: "Backend container image", asset: "demo-backend", signal: "Container image", context: "Production API deployment", related: "Image registry, API service, service role", owner: "Platform", steps: ["Confirm source repository", "Review image ownership", "Verify inventory metadata"] },
      { id: "ASSET-02", score: 17, title: "Worker service", asset: "sync-worker", signal: "Scheduled service", context: "Nightly data sync", related: "Worker image and job schedule", owner: "Infrastructure", steps: ["Review the deployment", "Confirm image provenance", "Verify inventory coverage"] },
      { id: "ASSET-03", score: 22, title: "Public web gateway", asset: "web-gateway", signal: "Network gateway", context: "Public web environment", related: "Frontend service and routing policy", owner: "Web", steps: ["Confirm the gateway record", "Check the linked service", "Verify the ownership tag"] },
    ],
  },
  Compliance: {
    menu: "Control options", initial: "signal", reviewLink: "Open control review",
    previewLabel: "Preview control review", previewNote: "The control owner verifies the evidence before updating its assessment.",
    options: {
      signal: { label: "Evidence", node: "Evidence", heading: "Control evidence", description: "Inspect the evidence recorded for the selected control." },
      context: { label: "Requirement", node: "Policy", heading: "Policy requirement", description: "Read the expected state for this internal control." },
      related: { label: "Scope", node: "Scope", heading: "Assessment scope", description: "Identify the resources included in this assessment." },
      steps: { label: "Control review", node: "Review", heading: "Control review workflow", description: "Compare the recorded evidence with the expected state." },
      owner: { label: "Accountability", node: "Owner", heading: "Control owner", description: "Find the team that signs off on this assessment." },
    },
    items: [
      { id: "RULE-01", score: 42, title: "Public access control requires review", asset: "demo-frontend", signal: "Gateway policy snapshot", context: "Public routes require owner approval", related: "Frontend and public gateway", owner: "Infrastructure", steps: ["Review control evidence", "Confirm the intended policy", "Re-run the control check"] },
      { id: "RULE-02", score: 32, title: "Image ownership evidence is incomplete", asset: "sync-worker", signal: "Missing image owner tag", context: "Deployed images must have an owner", related: "Worker and image registry", owner: "Platform", steps: ["Check the registry evidence", "Record the responsible owner", "Verify the tag on the next snapshot"] },
      { id: "RULE-03", score: 19, title: "Backup review needs sign-off", asset: "app-storage", signal: "Restore test awaiting approval", context: "Restore checks require a recorded review", related: "Application storage and backup record", owner: "Data", steps: ["Read the restore test summary", "Confirm the retention policy", "Record the owner’s sign-off"] },
    ],
  },
};

export function optionSummary(item: Item, facet: Facet) {
  if (facet === "steps") return `${item.steps.length} review steps`;
  if (facet === "owner") return `${item.owner} team`;
  return item[facet];
}
