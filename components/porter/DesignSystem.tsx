"use client";

import { useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import { contrastLabel, contrastRatio } from "@/lib/porter/contrast";
import { deploySummary, type Deploy, type Status } from "@/lib/porter/sampleApp";
import { createTheme, palette, type PorterMode } from "@/lib/porter/theme";
import { useThemeMode } from "./theme-mode";
import { Badge, Button, Chip, DeployRow, LogLine, Segmented } from "./ui";

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const VARIANTS = ["primary", "secondary", "ghost", "danger"] as const;
const VISUALS = ["default", "hover", "focus", "disabled"] as const;
const STATUSES: Status[] = ["Running", "Building", "Deployed", "Failed", "Rolled back"];

const SWATCHES: { name: string; fill: string; text: string; hex: string }[] = [
  { name: "ink", fill: palette.ink, text: "#ffffff", hex: palette.ink },
  { name: "paper", fill: palette.paper, text: palette.ink, hex: palette.paper },
  { name: "yellow", fill: palette.yellow, text: palette.ink, hex: palette.yellow },
  { name: "blue", fill: palette.blue, text: "#000000", hex: palette.blue },
  { name: "violet", fill: palette.violet, text: "#ffffff", hex: palette.violet },
  { name: "good", fill: palette.good, text: "#ffffff", hex: palette.good },
  { name: "bad", fill: palette.bad, text: "#ffffff", hex: palette.bad },
  { name: "good dark", fill: palette.darkBg, text: palette.goodDark, hex: palette.goodDark },
  { name: "bad dark", fill: palette.darkBg, text: palette.badDark, hex: palette.badDark },
];

const SPACES = [4, 8, 16, 24, 32, 48];

const successRow: Deploy = {
  version: "v13",
  sha: "e09d51f",
  status: "Deployed",
  when: "Today 07:02",
  steps: [
    { name: "Build", seconds: 54, state: "Succeeded" },
    { name: "Predeploy", seconds: 6, state: "Succeeded" },
    { name: "Deploy", seconds: 26, state: "Succeeded" },
  ],
};

const failedRow: Deploy = {
  version: "v12",
  sha: "3b77a10",
  status: "Failed",
  when: "Yesterday 18:40",
  steps: [
    { name: "Build", seconds: 61, state: "Succeeded" },
    { name: "Predeploy", seconds: 8, state: "Succeeded" },
    { name: "Deploy", seconds: 12, state: "Failed" },
  ],
};

const Stack = styled.div`
  display: grid;
  gap: 32px;
  min-width: 0;
`;

const Block = styled.div`
  display: grid;
  gap: 12px;
  min-width: 0;
`;

const Heading = styled.h3`
  margin: 0;
  font-family: var(--font-pt-sans), "IBM Plex Sans", system-ui, sans-serif;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: #000000;
`;

const SyncLine = styled.p`
  margin: 0;
  max-width: 40rem;
  font-size: 16px;
  line-height: 1.5;
  color: #000000;
`;

const Swatches = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
`;

const Swatch = styled.li`
  display: grid;
  gap: 6px;
  width: 132px;
  min-width: 0;
`;

const SwatchColor = styled.span<{ $fill: string; $text: string }>`
  width: 48px;
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #000000;
  background: ${({ $fill }) => $fill};
  color: ${({ $text }) => $text};
  font-family: var(--font-pt-sans), "IBM Plex Sans", system-ui, sans-serif;
  font-size: 16px;
  font-weight: 500;
`;

const Meta = styled.span`
  font-family: var(--font-pt-mono), "IBM Plex Mono", ui-monospace, monospace;
  font-size: 12px;
  line-height: 1.4;
  color: #000000;
  overflow-wrap: anywhere;
`;

const ChipText = styled.span`
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 8px;
  border: 1px solid #000000;
  border-radius: 6px;
  font-family: var(--font-pt-mono), "IBM Plex Mono", ui-monospace, monospace;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: #000000;
  background: #ffffff;
  width: fit-content;
`;

const Specimen = styled.div`
  display: grid;
  gap: 10px;
  min-width: 0;
  color: #000000;
`;

const SpecimenHeading = styled.p`
  margin: 0;
  font-family: var(--font-pt-sans), "IBM Plex Sans", system-ui, sans-serif;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
`;

const SpecimenBody = styled.p`
  margin: 0;
  font-family: var(--font-pt-sans), "IBM Plex Sans", system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.5;
`;

const SpecimenMono = styled.p`
  margin: 0;
  font-family: var(--font-pt-mono), "IBM Plex Mono", ui-monospace, monospace;
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
`;

const SpecimenLabel = styled.p`
  margin: 0;
  font-family: var(--font-pt-mono), "IBM Plex Mono", ui-monospace, monospace;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Spaces = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: end;
`;

const SpaceItem = styled.div`
  display: grid;
  gap: 6px;
  justify-items: start;
`;

const SpaceBar = styled.span<{ $size: number }>`
  display: block;
  width: ${({ $size }) => $size}px;
  height: 16px;
  background: #000000;
`;

const Panels = styled.div`
  display: grid;
  gap: 16px;
  min-width: 0;
  @media (min-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const Panel = styled.div`
  min-width: 0;
  display: grid;
  gap: 16px;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.bg};
  color: ${({ theme }) => theme.color.text};
`;

const PanelTitle = styled.h4`
  margin: 0;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
`;

const RowLabel = styled.p`
  margin: 0 0 8px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Wrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-end;
  min-width: 0;
`;

const StateCell = styled.div`
  display: grid;
  gap: 6px;
  justify-items: start;
`;

const StateCaption = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  letter-spacing: 0.04em;
`;

const JsonPanel = styled.div`
  min-width: 0;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.bg};
  color: ${({ theme }) => theme.color.text};
`;

const Summary = styled.summary`
  min-height: 44px;
  min-width: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
`;

const Pre = styled.pre`
  margin: 16px 0;
  padding: 16px;
  max-width: 100%;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.color.raised};
  color: ${({ theme }) => theme.color.text};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  line-height: 1.45;
`;

const CopyRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

function labelFor(visual: (typeof VISUALS)[number]): string {
  if (visual === "default") return "Default";
  if (visual === "hover") return "Hover";
  if (visual === "focus") return "Focus";
  return "Disabled";
}

function ThemePanel({ tone, active }: { tone: PorterMode; active: boolean }) {
  const theme = createTheme(tone);
  return (
    <ThemeProvider theme={theme}>
      <Panel>
        <PanelTitle>{tone === "light" ? "Light" : "Dark"}</PanelTitle>
        {active ? <Chip>Shown in the demo</Chip> : null}
        <div>
          <RowLabel>Buttons</RowLabel>
          {VARIANTS.map((variant) => (
            <div key={variant}>
              <RowLabel>
                {variant === "primary" ? "Primary" : variant === "secondary" ? "Secondary" : variant === "ghost" ? "Ghost" : "Danger"}
              </RowLabel>
              <Wrap>
                {VISUALS.map((visual) => (
                  <StateCell key={visual}>
                    <StateCaption>{labelFor(visual)}</StateCaption>
                    <Button
                      variant={variant}
                      visual={visual === "disabled" ? "default" : visual}
                      disabled={visual === "disabled"}
                      tabIndex={-1}
                    >
                      {variant === "primary"
                        ? "Primary"
                        : variant === "secondary"
                          ? "Secondary"
                          : variant === "ghost"
                            ? "Ghost"
                            : "Danger"}
                    </Button>
                  </StateCell>
                ))}
              </Wrap>
            </div>
          ))}
        </div>
        <div>
          <RowLabel>Status badges</RowLabel>
          <Wrap>
            {STATUSES.map((status) => (
              <Badge key={status} status={status} />
            ))}
          </Wrap>
        </div>
        <div>
          <RowLabel>Deploy rows</RowLabel>
          <DeployRow
            version={successRow.version}
            sha={successRow.sha}
            status={successRow.status}
            when={successRow.when}
            summary={deploySummary(successRow)}
            allowRollback
            tabIndex={-1}
          />
          <DeployRow
            version={failedRow.version}
            sha={failedRow.sha}
            status={failedRow.status}
            when={failedRow.when}
            summary={deploySummary(failedRow)}
            tabIndex={-1}
          />
        </div>
        <div>
          <RowLabel>Log line</RowLabel>
          <LogLine time="09:14:21" service="web" level="info" message="GET /health 200 4ms" />
          <LogLine time="18:40:06" service="web" level="error" message="GET /health 503 8002ms" />
        </div>
      </Panel>
    </ThemeProvider>
  );
}

export default function DesignSystem() {
  const { mode, setMode } = useThemeMode();
  const json = JSON.stringify(createTheme(mode), null, 2);
  const [copied, setCopied] = useState("");

  async function copyTokens() {
    try {
      await navigator.clipboard.writeText(json);
      setCopied("Copied");
    } catch {
      setCopied("Select the tokens and copy them");
    }
  }

  return (
    <Stack>
      <SyncLine>The demo is using the {mode} theme. Light and dark below use the same components.</SyncLine>
      <Segmented
        label="Theme, synced with the demo"
        value={mode}
        options={THEME_OPTIONS}
        onChange={(value) => setMode(value as PorterMode)}
      />

      <Block>
        <Heading>Color</Heading>
        <Swatches>
          {SWATCHES.map((swatch) => {
            const ratio = contrastRatio(swatch.text, swatch.fill);
            const grade = contrastLabel(ratio);
            return (
              <Swatch key={swatch.name}>
                <SwatchColor $fill={swatch.fill} $text={swatch.text}>
                  Aa
                </SwatchColor>
                <Meta>{swatch.name}</Meta>
                <Meta>{swatch.hex}</Meta>
                <ChipText>{grade}</ChipText>
              </Swatch>
            );
          })}
        </Swatches>
      </Block>

      <Block>
        <Heading>Type</Heading>
        <Specimen>
          <SpecimenHeading>Status, deploys and logs</SpecimenHeading>
          <SpecimenBody>React, TypeScript and styled components.</SpecimenBody>
          <SpecimenMono>09:14:02 web GET /health 200 4ms</SpecimenMono>
          <SpecimenLabel>Sample data</SpecimenLabel>
        </Specimen>
      </Block>

      <Block>
        <Heading>Spacing</Heading>
        <SpecimenLabel>Spacing in pixels</SpecimenLabel>
        <Spaces>
          {SPACES.map((size) => (
            <SpaceItem key={size}>
              <Meta>{size}</Meta>
              <SpaceBar $size={size} />
            </SpaceItem>
          ))}
        </Spaces>
      </Block>

      <Block>
        <Heading>Components</Heading>
        <Panels>
          <ThemePanel tone="light" active={mode === "light"} />
          <ThemePanel tone="dark" active={mode === "dark"} />
        </Panels>
      </Block>

      <ThemeProvider theme={createTheme(mode)}>
        <JsonPanel>
          <details>
            <Summary>Tokens as JSON</Summary>
            <Pre>{json}</Pre>
            <CopyRow>
              <Button onClick={copyTokens}>Copy tokens</Button>
              <span aria-live="polite">{copied}</span>
            </CopyRow>
          </details>
        </JsonPanel>
      </ThemeProvider>
    </Stack>
  );
}
