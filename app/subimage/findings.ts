export const modules = [
  "Issues",
  "Vulnerabilities",
  "Attack Paths",
  "Inventory",
  "Compliance",
] as const;
export const facets = [
  "Signals",
  "Exposure",
  "Blast radius",
  "Fix",
  "References",
] as const;
export type Module = (typeof modules)[number];
export type Facet = (typeof facets)[number];
export type Step = readonly [
  title: string,
  description: string,
  before: string,
  after: string,
];

export interface Finding {
  id: string;
  title: string;
  score: number;
  asset: string;
  owner: string;
  evidence: string;
  epss?: string;
  source: string;
  related: string;
  path: readonly [string, string, string];
  public: boolean;
  summary: string;
  steps: Step[];
}

const backend: Finding = {
  id: "SUB-4011",
  title: "Backend image ships vulnerable TLS dependencies",
  score: 60,
  asset: "demo-backend",
  owner: "Platform",
  evidence: "3 linked CVEs",
  epss: "73.3%",
  source: "services/backend/Dockerfile",
  related: "15 packages",
  path: ["Internet", "Backend", "Data store"],
  public: true,
  summary:
    "Refresh the base image and dependency lockfile, then verify the rebuilt backend image.",
  steps: [
    [
      "Update the base image",
      "Move the build to the reviewed base revision.",
      "base:r17",
      "base:r18",
    ],
    [
      "Refresh the dependency lock",
      "Pin the reviewed TLS packages in the lockfile.",
      "uv.lock@r34",
      "uv.lock@r35",
    ],
    [
      "Rebuild and verify",
      "Scan the new image before promoting it.",
      "backend:r81",
      "backend:r82",
    ],
  ],
};

const ingress: Finding = {
  id: "SUB-4012",
  title: "Public ingress reaches the frontend service",
  score: 47,
  asset: "demo-frontend",
  owner: "Web",
  evidence: "4 ingress rules",
  source: "network/ingress.yaml",
  related: "2 services",
  path: ["Internet", "Gateway", "Frontend"],
  public: true,
  summary:
    "Review the public listener, restrict its routing scope, and check the resulting policy.",
  steps: [
    [
      "Scope the listener",
      "Expose only the intended public entry point.",
      "all ports",
      "HTTPS",
    ],
    [
      "Narrow the route",
      "Keep the public route on the frontend.",
      "all services",
      "frontend",
    ],
    [
      "Verify the policy",
      "Review the effective ingress rules.",
      "pending",
      "reviewed",
    ],
  ],
};

const worker: Finding = {
  id: "SUB-4013",
  title: "Sync worker image has no tracked source",
  score: 29,
  asset: "sync-worker",
  owner: "Infrastructure",
  evidence: "1 image record",
  source: "workers/sync/deploy.yaml",
  related: "2 resources",
  path: ["Registry", "Worker", "Queue"],
  public: false,
  summary:
    "Connect the worker image to its source revision so its owner can verify each deployment.",
  steps: [
    [
      "Identify the source",
      "Attach the repository to the image record.",
      "unlinked",
      "workers/sync",
    ],
    [
      "Record the revision",
      "Pin the build to a traceable revision.",
      "latest",
      "worker:r12",
    ],
    [
      "Refresh inventory",
      "Check that the deployed image resolves to its source.",
      "untracked",
      "tracked",
    ],
  ],
};

const ownership: Finding = {
  id: "SUB-4014",
  title: "Backend image is missing an owner",
  score: 17,
  asset: "backend-build",
  owner: "Platform",
  evidence: "1 missing label",
  source: "catalog/backend.yaml",
  related: "2 records",
  path: ["Registry", "Image", "Catalog"],
  public: false,
  summary:
    "Add an ownership record to the image catalog and verify that the service inherits it.",
  steps: [
    [
      "Assign the team",
      "Record the team responsible for this image.",
      "unassigned",
      "platform",
    ],
    [
      "Link the service",
      "Attach the ownership record to its service.",
      "unlinked",
      "backend",
    ],
    [
      "Verify the catalog",
      "Refresh the record and check the owner label.",
      "pending",
      "verified",
    ],
  ],
};

export const findings: Record<Module, Finding[]> = {
  Issues: [backend, ingress, worker, ownership],
  Vulnerabilities: [
    { ...backend, id: "VUL-101", title: "TLS libraries in the backend image" },
    {
      ...backend,
      id: "VUL-102",
      title: "Frontend image inherits an outdated base",
      score: 35,
      epss: undefined,
      asset: "demo-frontend",
      owner: "Web",
      source: "services/frontend/Dockerfile",
      evidence: "2 image layers",
      path: ["Internet", "Gateway", "Frontend"],
      related: "2 images",
      summary:
        "Pin a reviewed base revision for the frontend build and verify its resulting image.",
      steps: [
        backend.steps[0],
        [
          "Rebuild the frontend",
          "Publish the candidate to the sample registry.",
          "web:r20",
          "web:r21",
        ],
        [
          "Scan the image",
          "Compare the candidate scan with the previous build.",
          "pending",
          "reviewed",
        ],
      ],
    },
  ],
  "Attack Paths": [
    {
      ...ingress,
      id: "PATH-01",
      title: "Public workload can reach the data store",
      score: 70,
      asset: "demo-backend",
      owner: "Infrastructure",
      path: backend.path,
      source: "network/backend-policy.yaml",
      evidence: "2 graph edges",
      related: "3 resources",
      summary:
        "Review public ingress and limit the workload’s data access to its intended role.",
      steps: [
        ingress.steps[0],
        [
          "Review the service role",
          "Limit permissions to the intended data operations.",
          "broad access",
          "scoped role",
        ],
        [
          "Verify the graph",
          "Refresh observed relationships after the change.",
          "prior graph",
          "new snapshot",
        ],
      ],
    },
  ],
  Inventory: [
    { ...ownership, id: "ASSET-01", title: "Backend container image" },
    { ...worker, id: "ASSET-02", title: "Sync worker service" },
  ],
  Compliance: [
    {
      ...ingress,
      id: "RULE-01",
      score: 42,
      title: "Public ingress control requires evidence",
    },
  ],
};
