"use client";

import { useEffect, useId, useRef } from "react";
import styled from "styled-components";
import type { LogEntry, ServiceId } from "@/lib/porter/sampleApp";
import { CloseIcon } from "./icons";
import { Chip, IconButton, LogLine } from "./ui";

const Block = styled.section`
  min-width: 0;
  padding: 16px;
  display: grid;
  gap: 8px;
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const SearchRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  min-width: 0;
`;

const Label = styled.label`
  min-height: 44px;
  min-width: 44px;
  display: inline-flex;
  align-items: center;
  font-size: 16px;
  font-weight: 500;
`;

const Field = styled.div`
  display: flex;
  flex: 1 1 180px;
  gap: 8px;
  align-items: center;
  min-width: 0;
`;

const Input = styled.input`
  box-sizing: border-box;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 44px;
  height: 44px;
  padding: 0 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.bg};
  color: ${({ theme }) => theme.color.text};
  font-family: ${({ theme }) => theme.font.sans};
  font-size: 16px;
  line-height: 1.2;

  &&:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: 2px;
  }
`;

const Scroller = styled.div`
  max-height: 320px;
  overflow-x: hidden;
  overflow-y: auto;
  min-width: 0;
  border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const Lines = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const Empty = styled.p`
  margin: 12px 0;
  font-size: 16px;
`;

const VISIBLE_CAP = 60;

export function LogPane({
  lines,
  query,
  onQuery,
  freshId,
  service,
}: {
  lines: LogEntry[];
  query: string;
  onQuery: (value: string) => void;
  freshId: string | null;
  service: ServiceId | "all";
}) {
  const inputId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const needle = query.trim().toLowerCase();
  const filtered = lines.filter((line) => {
    if (service !== "all" && line.service !== service) return false;
    if (!needle) return true;
    const haystack = `${line.time} ${line.service} ${line.level === "error" ? "error" : ""} ${line.message}`.toLowerCase();
    return haystack.includes(needle);
  });
  const visible = filtered.slice(-VISIBLE_CAP);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [visible.length, freshId]);

  return (
    <Block>
      <Head>
        <Title>Logs</Title>
        <Chip>Sample data</Chip>
        {service !== "all" ? <Chip>{service}</Chip> : null}
      </Head>
      <SearchRow>
        <Label htmlFor={inputId}>Search logs</Label>
        <Field>
          <Input
            id={inputId}
            type="text"
            value={query}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onQuery(event.target.value)}
          />
          {query ? (
            <IconButton label="Clear search" onClick={() => onQuery("")}>
              <CloseIcon />
            </IconButton>
          ) : null}
        </Field>
      </SearchRow>
      <Scroller ref={scroller}>
        {visible.length === 0 ? (
          <Empty>No matching lines</Empty>
        ) : (
          <Lines aria-live="off" aria-label="Log lines">
            {visible.map((line) => (
              <li key={line.id}>
                <LogLine
                  time={line.time}
                  service={line.service}
                  message={line.message}
                  level={line.level}
                  fresh={line.id === freshId}
                />
              </li>
            ))}
          </Lines>
        )}
      </Scroller>
    </Block>
  );
}
