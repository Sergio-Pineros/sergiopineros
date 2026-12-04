"use client";

import styled from "styled-components";
import { APP, type Deploy } from "@/lib/porter/sampleApp";
import { Badge, Button, Chip } from "./ui";

const Header = styled.header`
  display: grid;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
  min-width: 0;
`;

const Top = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: flex-start;
  justify-content: space-between;
`;

const NameBlock = styled.div`
  display: grid;
  gap: 8px;
  min-width: 0;
`;

const Name = styled.h3`
  margin: 0;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
  overflow-wrap: anywhere;
`;

const NameRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

const AppStatus = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

const Eyebrow = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
`;

const Meta = styled.p`
  margin: 0;
  font-size: 16px;
  line-height: 1.4;
  color: ${({ theme }) => theme.color.textSoft};
`;

export function AppHeader({
  selected,
  current,
  building,
  onRedeploy,
}: {
  selected: Deploy;
  current: Deploy;
  building: boolean;
  onRedeploy: () => void;
}) {
  const viewingCurrent = selected.version === current.version;

  return (
    <Header>
      <Top>
        <NameBlock>
          <NameRow>
            <Name>{APP.name}</Name>
            <Chip>Sample data</Chip>
          </NameRow>
          <Meta>
            Current {current.version}
            {viewingCurrent ? "" : `. Viewing ${selected.version}`}
          </Meta>
        </NameBlock>
        <AppStatus>
          <Eyebrow>App</Eyebrow>
          <Badge status={current.status} />
        </AppStatus>
      </Top>
      <Chips>
        <Chip>{APP.repo}</Chip>
        <Chip>{APP.branch}</Chip>
        <Chip>{selected.sha}</Chip>
        <Chip>{APP.host}</Chip>
        <Chip>{selected.version}</Chip>
        {viewingCurrent ? <Chip>Current</Chip> : null}
      </Chips>
      {viewingCurrent ? (
        <div>
          <Button onClick={onRedeploy} disabled={building}>
            Redeploy
          </Button>
        </div>
      ) : null}
    </Header>
  );
}
