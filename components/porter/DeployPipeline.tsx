"use client";

import styled from "styled-components";
import type { Deploy, StepState } from "@/lib/porter/sampleApp";
import { CheckIcon, CrossIcon, DotIcon } from "./icons";
import { Badge, Chip } from "./ui";

const Block = styled.section`
  min-width: 0;
  padding: 16px;
  display: grid;
  gap: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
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

const Steps = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
  @container porterdemo (min-width: 640px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const Step = styled.li`
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.raised};
  padding: 12px;
  display: grid;
  gap: 4px;
`;

const StepName = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Duration = styled.span`
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
`;

const State = styled.span<{ $state: StepState }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  color: ${({ theme, $state }) => {
    if ($state === "Failed") return theme.color.bad;
    if ($state === "Succeeded") return theme.color.good;
    if ($state === "Waiting") return theme.color.textSoft;
    return theme.color.text;
  }};
`;

function stateIcon(state: StepState) {
  if (state === "Succeeded") return <CheckIcon />;
  if (state === "Failed") return <CrossIcon />;
  return <DotIcon />;
}

export function DeployPipeline({ deploy }: { deploy: Deploy }) {
  return (
    <Block aria-label={`Pipeline for ${deploy.version}`}>
      <Head>
        <Title>Pipeline</Title>
        <Chip>{deploy.version}</Chip>
        <Badge status={deploy.status} />
        <Chip>Sample data</Chip>
      </Head>
      <Steps>
        {deploy.steps.map((step) => (
          <Step key={step.name}>
            <StepName>{step.name}</StepName>
            <Duration>{step.state === "Succeeded" || step.state === "Failed" ? `${step.seconds}s` : step.state}</Duration>
            <State $state={step.state}>
              {stateIcon(step.state)}
              {step.state}
            </State>
          </Step>
        ))}
      </Steps>
    </Block>
  );
}
