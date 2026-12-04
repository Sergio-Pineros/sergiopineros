"use client";

import { Fragment, useState } from "react";
import { ArrowRight, Box, Braces, Database, Globe, Layers, Network, Package, Server } from "lucide-react";
import type { Item } from "./workspace-data";
import "./resource-map.css";

const icons = {
  "Public gateway": Globe,
  "Private gateway": Network,
  "Public endpoint": Globe,
  "Running container": Box,
  "Container image": Layers,
  "Source repository": Braces,
  "Dependency": Package,
  "Scheduled job": Server,
  "Storage": Database,
  "Backup": Database,
} as const;

type Resource = {
  kind: keyof typeof icons;
  name: string;
  summary: string;
};

type Connection = {
  relation: string;
  target: Resource;
};

type Route = {
  gateway: Resource;
  connections: Connection[];
  branch?: Connection;
  branchFrom?: string;
  focus: string;
};

const backendImage: Resource = {
  kind: "Container image",
  name: "backend:v1.4",
  summary: "The packaged version running in demo-backend. Its dependency scan flagged the TLS library.",
};

const backendGateway: Resource = {
  kind: "Public gateway",
  name: "api.example.com",
  summary: "The gateway accepts public HTTPS requests and routes them to the backend service.",
};

const backendContainer: Resource = {
  kind: "Running container",
  name: "demo-backend",
  summary: "This running copy of the API uses backend:v1.4.",
};

const frontendGateway: Resource = {
  kind: "Public gateway",
  name: "app.example.com",
  summary: "This gateway routes public requests to the web frontend.",
};

const frontendConnections: Connection[] = [
  { relation: "Routes to", target: { kind: "Running container", name: "demo-frontend", summary: "The web application reached through app.example.com." } },
  { relation: "Runs image", target: { kind: "Container image", name: "frontend:v2.1", summary: "The deployed frontend build. The base image is due for an update." } },
  { relation: "Built from", target: { kind: "Source repository", name: "demo/web", summary: "The source code and build configuration for the frontend image." } },
];

const routes: Record<Item["asset"], Route> = {
  "demo-backend": {
    gateway: backendGateway,
    connections: [
      { relation: "Routes to", target: backendContainer },
      { relation: "Runs image", target: backendImage },
      { relation: "Built from", target: { kind: "Source repository", name: "demo/api", summary: "Update the dependency version here, then rebuild and deploy a new image." } },
    ],
    branchFrom: backendImage.name,
    branch: { relation: "Contains", target: { kind: "Dependency", name: "TLS library", summary: "The scan flagged this library in backend:v1.4. The library is part of the deployed image." } },
    focus: backendImage.name,
  },
  "demo-frontend": { gateway: frontendGateway, connections: frontendConnections, focus: "demo-frontend" },
  "web-gateway": { gateway: frontendGateway, connections: frontendConnections, focus: frontendGateway.name },
  "sync-worker": {
    gateway: { kind: "Scheduled job", name: "nightly-sync", summary: "The schedule starts the worker once a night." },
    connections: [
      { relation: "Starts", target: { kind: "Running container", name: "sync-worker", summary: "This internal worker runs the nightly data sync." } },
      { relation: "Runs image", target: { kind: "Container image", name: "worker:stable", summary: "The worker’s deployed image. The inventory has yet to link its source repository." } },
    ],
    focus: "sync-worker",
  },
  "staging-api": {
    gateway: { kind: "Private gateway", name: "shared-gateway", summary: "The staging service shares an internal routing boundary with production." },
    connections: [
      { relation: "Routes to", target: { kind: "Running container", name: "staging-api", summary: "This container runs the staging API." } },
      { relation: "Runs image", target: { kind: "Container image", name: "api:staging", summary: "The container image deployed in staging." } },
    ],
    focus: "staging-api",
  },
  "app-storage": {
    gateway: { kind: "Storage", name: "app-storage", summary: "Storage used by the application and included in the backup control." },
    connections: [
      { relation: "Backed up to", target: { kind: "Backup", name: "daily-snapshot", summary: "The team completed a restore test. The owner still needs to review the evidence." } },
    ],
    focus: "app-storage",
  },
};

const backendAccessRoute: Route = {
  gateway: backendGateway,
  connections: [
    { relation: "Routes to", target: backendContainer },
    { relation: "Can read", target: { kind: "Storage", name: "app-storage", summary: "The backend’s service role grants read access. The team is reviewing whether the service needs it." } },
  ],
  focus: backendContainer.name,
};

export default function ResourceMap({ item }: { item: Item }) {
  const route = item.id === "PATH-01" ? backendAccessRoute : routes[item.asset];
  const resources = [route.gateway, ...route.connections.map(({ target }) => target)];
  const [selectedName, setSelectedName] = useState(route.focus);
  const selected = resources.find(({ name }) => name === selectedName) ?? route.branch?.target ?? resources[0];

  function resourceButton(resource: Resource) {
    const Icon = icons[resource.kind];
    return (
      <button type="button" className="resource-node" aria-pressed={selected.name === resource.name} onClick={() => setSelectedName(resource.name)}>
        <Icon size={18} aria-hidden="true" />
        <span className="resource-kind">{resource.kind}</span>
        <span className="resource-name">{resource.name}</span>
      </button>
    );
  }

  return (
    <section className="resource-map" aria-labelledby="resource-map-title">
      <div className="resource-map-body">
        <header>
          <h2 id="resource-map-title">Resource map</h2>
          <p>Select a node to see what it does.</p>
        </header>
        <div className="resource-route">
          {resources.map((resource, index) => (
            <Fragment key={resource.name}>
              {index > 0 && (
                <span className="resource-edge"><span>{route.connections[index - 1].relation}</span><ArrowRight size={16} aria-hidden="true" /></span>
              )}
              <div className="resource-position">
                {resourceButton(resource)}
                {route.branch && route.branchFrom === resource.name && (
                  <div className="resource-branch">
                    <span className="resource-edge"><span>{route.branch.relation}</span><ArrowRight size={16} aria-hidden="true" /></span>
                    {resourceButton(route.branch.target)}
                  </div>
                )}
              </div>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="resource-inspector" aria-live="polite">
        <p className="resource-kind">{selected.kind}</p>
        <h3>{selected.name}</h3>
        <p>{selected.summary}</p>
      </div>
    </section>
  );
}
