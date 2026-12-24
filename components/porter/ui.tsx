"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import styled, { css, keyframes } from "styled-components";
import type { PorterTheme } from "@/lib/porter/theme";
import type { Status } from "@/lib/porter/sampleApp";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Visual = "default" | "hover" | "focus";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  visual?: Visual;
  block?: boolean;
  grow?: boolean;
};

function hoverRule(theme: PorterTheme, variant: Variant) {
  if (variant === "primary") {
    return css`
      background: ${theme.color.yellow};
      color: #000000;
      border-color: ${theme.color.yellow};
    `;
  }
  if (variant === "danger") {
    return css`
      background: ${theme.color.dangerHover};
      color: ${theme.color.bad};
      border-color: ${theme.color.bad};
    `;
  }
  return css`
    background: ${theme.color.hover};
    color: ${theme.color.text};
    border-color: ${variant === "ghost" ? "transparent" : theme.color.line};
  `;
}

const Btn = styled.button<{ $variant: Variant; $visual: Visual; $block: boolean; $grow: boolean }>`
  appearance: none;
  margin: 0;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  min-width: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border-style: solid;
  border-width: 1px;
  font-family: ${({ theme }) => theme.font.sans};
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.01em;
  cursor: pointer;
  text-align: center;

  ${({ theme, $variant }) =>
    $variant === "primary" &&
    css`
      background: ${theme.color.primary};
      color: ${theme.color.primaryText};
      border-color: ${theme.color.primary};
    `}
  ${({ theme, $variant }) =>
    $variant === "secondary" &&
    css`
      background: transparent;
      color: ${theme.color.text};
      border-color: ${theme.color.line};
    `}
  ${({ theme, $variant }) =>
    $variant === "ghost" &&
    css`
      background: transparent;
      color: ${theme.color.text};
      border-color: transparent;
    `}
  ${({ theme, $variant }) =>
    $variant === "danger" &&
    css`
      background: transparent;
      color: ${theme.color.bad};
      border-color: ${theme.color.bad};
    `}

  ${({ $block }) =>
    $block &&
    css`
      width: 100%;
      justify-content: flex-start;
      text-align: left;
      padding: 8px 12px;
      height: auto;
      flex-wrap: wrap;
    `}
  ${({ $grow }) =>
    $grow &&
    css`
      flex: 1 1 180px;
      max-width: 100%;
      justify-content: flex-start;
      text-align: left;
      padding: 8px 12px;
      height: auto;
    `}

  ${({ theme, $variant, $visual }) => $visual === "hover" && hoverRule(theme, $variant)}
  ${({ theme, $visual }) =>
    $visual === "focus" &&
    css`
      outline: 3px solid ${theme.color.focus};
      outline-offset: 2px;
    `}

  &:hover:not(:disabled) {
    ${({ theme, $variant }) => hoverRule(theme, $variant)}
  }

  &&:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", visual = "default", block = false, grow = false, type = "button", ...props },
  ref,
) {
  return <Btn ref={ref} type={type} $variant={variant} $visual={visual} $block={block} $grow={grow} {...props} />;
});

const IconBtn = styled.button`
  appearance: none;
  margin: 0;
  box-sizing: border-box;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.raised};
  color: ${({ theme }) => theme.color.text};
  cursor: pointer;

  &&:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: 2px;
  }
`;

export function IconButton({
  label,
  children,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <IconBtn type={type} aria-label={label} {...props}>
      {children}
    </IconBtn>
  );
}

const Mark = styled.span<{ $status: Status }>`
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 2px 8px;
  border-radius: 6px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: 0.02em;
  white-space: nowrap;
  background: ${({ theme, $status }) => {
    if ($status === "Running") return theme.color.mint;
    if ($status === "Building") return theme.color.yellow;
    if ($status === "Failed") return theme.mode === "dark" ? "#3a1214" : theme.color.bad;
    if ($status === "Rolled back") return theme.mode === "dark" ? theme.color.selected : theme.color.violetSoft;
    return theme.mode === "dark" ? theme.color.selected : theme.color.sky;
  }};
  color: ${({ theme, $status }) => {
    if ($status === "Building") return "#000000";
    if ($status === "Failed") return theme.mode === "dark" ? theme.color.bad : "#ffffff";
    if ($status === "Running" && theme.mode === "dark") return theme.color.good;
    if ($status === "Rolled back" && theme.mode === "dark") return theme.color.violetSoft;
    if ($status === "Deployed" && theme.mode === "dark") return theme.color.text;
    return theme.mode === "dark" ? theme.color.text : "#000000";
  }};
`;

export function Badge({ status }: { status: Status }) {
  return <Mark $status={status}>{status}</Mark>;
}

const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 2px 8px;
  border-radius: 6px;
  background: ${({ theme }) => theme.color.chip};
  color: ${({ theme }) => theme.color.chipText};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  line-height: 1.3;
  max-width: 100%;
  overflow-wrap: anywhere;
`;

export function Chip({ children }: { children: ReactNode }) {
  return <Pill>{children}</Pill>;
}

const lineIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const LogRow = styled.div<{ $error: boolean; $fresh: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: baseline;
  min-width: 0;
  padding: 6px 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 13px;
  line-height: 1.45;
  color: ${({ theme }) => theme.color.text};
  ${({ theme, $error }) =>
    $error &&
    css`
      box-shadow: inset 3px 0 0 ${theme.color.bad};
      padding-left: 8px;
    `}
  animation: ${({ $fresh }) => ($fresh ? lineIn : "none")} 120ms linear;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Time = styled.span`
  color: ${({ theme }) => theme.color.textSoft};
`;

const Message = styled.span`
  flex: 1 1 140px;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const ErrorWord = styled.span`
  color: ${({ theme }) => theme.color.bad};
  font-weight: 500;
`;

export function LogLine({
  time,
  service,
  message,
  level,
  fresh = false,
}: {
  time: string;
  service: string;
  message: string;
  level: "info" | "error";
  fresh?: boolean;
}) {
  return (
    <LogRow $error={level === "error"} $fresh={fresh} data-log-line="">
      <Time>{time}</Time>
      <Chip>{service}</Chip>
      {level === "error" ? <ErrorWord>Error</ErrorWord> : null}
      <Message>{message}</Message>
    </LogRow>
  );
}

const DeployWrap = styled.div<{ $selected: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: stretch;
  padding: 8px;
  background: ${({ theme, $selected }) => ($selected ? theme.color.selected : "transparent")};
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
  min-width: 0;
`;

const DeployCopy = styled.span`
  display: grid;
  gap: 4px;
  min-width: 0;
  width: 100%;
`;

const DeployTop = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

const Version = styled.span`
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const Quiet = styled.span`
  color: ${({ theme }) => theme.color.textSoft};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  line-height: 1.4;
  overflow-wrap: anywhere;
`;

export function DeployRow({
  version,
  sha,
  status,
  when,
  summary,
  selected = false,
  current = false,
  allowRollback = false,
  tabIndex,
  onSelect,
  onRollback,
}: {
  version: string;
  sha: string;
  status: Status;
  when: string;
  summary: string;
  selected?: boolean;
  current?: boolean;
  allowRollback?: boolean;
  tabIndex?: number;
  onSelect?: () => void;
  onRollback?: (trigger: HTMLButtonElement) => void;
}) {
  return (
    <DeployWrap $selected={selected} data-version={version} data-status={status}>
      <Button
        variant="ghost"
        grow
        aria-pressed={selected}
        aria-current={current ? "true" : undefined}
        tabIndex={tabIndex}
        onClick={onSelect}
      >
        <DeployCopy>
          <DeployTop>
            <Version>{version}</Version>
            <Chip>{sha}</Chip>
            <Badge status={status} />
            {current ? <Chip>Current</Chip> : null}
          </DeployTop>
          <Quiet>{when}</Quiet>
          <Quiet>{summary}</Quiet>
        </DeployCopy>
      </Button>
      {allowRollback ? (
        <Button
          variant="secondary"
          tabIndex={tabIndex}
          aria-label={`Roll back to ${version}`}
          onClick={(event) => onRollback?.(event.currentTarget)}
        >
          Roll back
        </Button>
      ) : null}
    </DeployWrap>
  );
}

const Seg = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SegBtn = styled.button<{ $on: boolean }>`
  appearance: none;
  margin: 0;
  box-sizing: border-box;
  min-height: 44px;
  min-width: 44px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid #000000;
  background: ${({ $on }) => ($on ? "#000000" : "#ffffff")};
  color: ${({ $on }) => ($on ? "#ffffff" : "#000000")};
  font-family: var(--font-pt-sans), "IBM Plex Sans", system-ui, sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
`;

export function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Seg role="group" aria-label={label}>
      {options.map((option) => (
        <SegBtn
          key={option.value}
          type="button"
          $on={option.value === value}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </SegBtn>
      ))}
    </Seg>
  );
}

export const PaperButton = styled.button<{ $on?: boolean }>`
  appearance: none;
  margin: 0;
  box-sizing: border-box;
  min-height: 44px;
  min-width: 44px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid #000000;
  background: ${({ $on }) => ($on ? "#ffea4b" : "#ffffff")};
  color: #000000;
  font-family: var(--font-pt-sans), "IBM Plex Sans", system-ui, sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
`;

export const ControlRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 16px;
`;
