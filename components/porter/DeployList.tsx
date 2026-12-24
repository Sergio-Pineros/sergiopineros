"use client";

import styled from "styled-components";
import { canRollback, deploySummary, type Deploy } from "@/lib/porter/sampleApp";
import { Chip, DeployRow } from "./ui";

const Block = styled.section`
  min-width: 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 16px 16px 8px;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const List = styled.div`
  display: grid;
`;

export function DeployList({
  deploys,
  selectedVersion,
  currentVersion,
  onSelect,
  onRollback,
}: {
  deploys: Deploy[];
  selectedVersion: string;
  currentVersion: string;
  onSelect: (version: string) => void;
  onRollback: (version: string, trigger: HTMLButtonElement) => void;
}) {
  return (
    <Block>
      <Head>
        <Title>Deploys</Title>
        <Chip>Sample data</Chip>
      </Head>
      <List role="group" aria-label="Deploys">
        {deploys.map((deploy) => (
          <DeployRow
            key={deploy.version}
            version={deploy.version}
            sha={deploy.sha}
            status={deploy.status}
            when={deploy.when}
            summary={deploySummary(deploy)}
            selected={deploy.version === selectedVersion}
            current={deploy.version === currentVersion}
            allowRollback={canRollback(deploy, currentVersion)}
            onSelect={() => onSelect(deploy.version)}
            onRollback={(trigger) => onRollback(deploy.version, trigger)}
          />
        ))}
      </List>
    </Block>
  );
}
