"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import {
  APP,
  cloneDeploys,
  EXTRA_SHAS,
  type Deploy,
  type ServiceId,
} from "@/lib/porter/sampleApp";
import { createTheme, type PorterMode } from "@/lib/porter/theme";
import { useLiveLogs } from "@/lib/porter/useLiveLogs";
import { usePrefersReducedMotion } from "@/lib/porter/usePrefersReducedMotion";
import { AppHeader } from "./AppHeader";
import { DeployList } from "./DeployList";
import { DeployPipeline } from "./DeployPipeline";
import { LogPane } from "./LogPane";
import { RollbackDialog } from "./RollbackDialog";
import { ServiceList } from "./ServiceList";
import { useThemeMode } from "./theme-mode";
import { ControlRow, PaperButton, Segmented } from "./ui";

const Frame = styled.section`
  container-type: inline-size;
  container-name: porterdemo;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.bg};
  color: ${({ theme }) => theme.color.text};
  box-shadow: ${({ theme }) => theme.shadow.frame};
  font-family: ${({ theme }) => theme.font.sans};
  font-size: 16px;
  line-height: 1.5;
  overflow: hidden;
  transition: background 200ms cubic-bezier(0.22, 1, 0.36, 1), color 200ms cubic-bezier(0.22, 1, 0.36, 1);
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Body = styled.div`
  display: grid;
  min-width: 0;
  @container porterdemo (min-width: 840px) {
    grid-template-columns: 260px minmax(0, 1fr);
  }
`;

const Main = styled.div`
  min-width: 0;
`;

const MotionNote = styled.p`
  margin: 0 0 16px;
  max-width: 40rem;
  font-size: 16px;
  line-height: 1.5;
`;

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export default function DashboardDemo() {
  const { mode, setMode } = useThemeMode();
  const theme = useMemo(() => createTheme(mode), [mode]);
  const reduced = usePrefersReducedMotion();
  const [live, setLive] = useState(true);
  const [override, setOverride] = useState(false);
  const [service, setService] = useState<ServiceId | "all">("all");
  const [deploys, setDeploys] = useState<Deploy[]>(() => cloneDeploys());
  const [currentVersion, setCurrentVersion] = useState("v14");
  const [selectedVersion, setSelectedVersion] = useState("v14");
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [building, setBuilding] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [docVisible, setDocVisible] = useState(true);
  const frameRef = useRef<HTMLElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const shaCursor = useRef(0);
  const buildToken = useRef(0);
  const buildTimer = useRef<number | null>(null);

  const playing = reduced ? live && override : live;
  const selected = deploys.find((deploy) => deploy.version === selectedVersion) ?? deploys[0];
  const current = deploys.find((deploy) => deploy.version === currentVersion) ?? deploys[0];
  const clock = playing && onScreen && docVisible && selected.version === "v14";
  const { lines, freshId } = useLiveLogs(selected.version, clock);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setOnScreen(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sync = () => setDocVisible(document.visibilityState === "visible");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    return () => {
      if (buildTimer.current) window.clearTimeout(buildTimer.current);
    };
  }, []);

  function toggleLive() {
    if (playing) {
      setLive(false);
      setOverride(false);
      return;
    }
    setLive(true);
    if (reduced) setOverride(true);
  }

  function redeploy() {
    if (building) return;
    const sha = EXTRA_SHAS[shaCursor.current % EXTRA_SHAS.length];
    shaCursor.current += 1;
    const token = buildToken.current + 1;
    buildToken.current = token;
    const finish = () => {
      if (buildToken.current !== token) return;
      setDeploys((prev) =>
        prev.map((deploy) =>
          deploy.version === currentVersion
            ? {
                ...deploy,
                sha,
                status: "Deployed",
                when: "Just now",
                steps: deploy.steps.map((step) => ({ ...step, state: "Succeeded" })),
              }
            : deploy,
        ),
      );
      setBuilding(false);
      setNotice(`Deployed ${sha}`);
    };
    if (reduced) {
      finish();
      return;
    }
    setBuilding(true);
    setDeploys((prev) =>
      prev.map((deploy) =>
        deploy.version === currentVersion
          ? {
              ...deploy,
              status: "Building",
              steps: deploy.steps.map((step, index) => ({
                ...step,
                state: index === 0 ? "Running" : "Waiting",
              })),
            }
          : deploy,
      ),
    );
    setNotice("Building sample deploy");
    buildTimer.current = window.setTimeout(finish, 1700);
  }

  function confirmRollback() {
    if (!pending) return;
    const version = pending;
    buildToken.current += 1;
    if (buildTimer.current) window.clearTimeout(buildTimer.current);
    setBuilding(false);
    setDeploys((prev) =>
      prev.map((deploy) => {
        if (deploy.version === version) return { ...deploy, status: "Rolled back" };
        if (deploy.version === currentVersion && deploy.status === "Rolled back") {
          return { ...deploy, status: "Deployed" };
        }
        return deploy;
      }),
    );
    setCurrentVersion(version);
    setSelectedVersion(version);
    setPending(null);
    setNotice(`Rolled back to ${version}`);
  }

  return (
    <div>
      <ControlRow>
        <Segmented
          label="Demo theme"
          value={mode}
          options={THEME_OPTIONS}
          onChange={(value) => setMode(value as PorterMode)}
        />
        <PaperButton type="button" $on={playing} aria-pressed={playing} onClick={toggleLive}>
          {playing ? "Pause live logs" : "Play live logs"}
        </PaperButton>
      </ControlRow>
      {reduced && !playing ? (
        <MotionNote>Reduced motion keeps live logs paused until you play them.</MotionNote>
      ) : null}
      {reduced && playing ? <MotionNote>Live logs are playing with reduced motion.</MotionNote> : null}
      <ThemeProvider theme={theme}>
        <Frame
          ref={frameRef}
          role="region"
          aria-label="Sample app dashboard concept"
          aria-busy={building}
          data-mode={mode}
          data-live-clock={clock ? "on" : "off"}
          data-app={APP.name}
        >
          <AppHeader selected={selected} current={current} building={building} onRedeploy={redeploy} />
          <Body>
            <ServiceList selected={service} onSelect={setService} />
            <Main>
              <DeployPipeline deploy={selected} />
              <DeployList
                deploys={deploys}
                selectedVersion={selected.version}
                currentVersion={current.version}
                onSelect={setSelectedVersion}
                onRollback={(version, trigger) => {
                  restoreFocus.current = trigger;
                  setPending(version);
                }}
              />
              <LogPane lines={lines} query={query} onQuery={setQuery} freshId={freshId} service={service} />
            </Main>
          </Body>
        </Frame>
        <RollbackDialog
          version={pending}
          onCancel={() => setPending(null)}
          onConfirm={confirmRollback}
          restoreFocus={restoreFocus}
        />
      </ThemeProvider>
      <p className="pt-sr" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}
