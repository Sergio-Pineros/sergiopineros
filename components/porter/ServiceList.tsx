"use client";

import styled from "styled-components";
import { SERVICES, serviceDetail, type ServiceId } from "@/lib/porter/sampleApp";
import { ClockIcon, CogIcon, GlobeIcon } from "./icons";
import { Badge, Button, Chip } from "./ui";

const Aside = styled.aside`
  min-width: 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
  @container porterdemo (min-width: 840px) {
    border-bottom: 0;
    border-right: 1px solid ${({ theme }) => theme.color.line};
  }
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 12px 12px 0;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const All = styled.div`
  padding: 8px;
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0 8px 8px;
  display: grid;
  gap: 8px;
`;

const Item = styled.li<{ $on: boolean }>`
  min-width: 0;
  border-radius: 8px;
  background: ${({ theme, $on }) => ($on ? theme.color.selected : "transparent")};
`;

const ServiceBody = styled.span`
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  width: 100%;
  min-width: 0;
  text-align: left;
`;

const Copy = styled.span`
  display: grid;
  gap: 2px;
  min-width: 0;
`;

const ServiceName = styled.span`
  font-weight: 500;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
`;

const Detail = styled.span`
  color: ${({ theme }) => theme.color.textSoft};
  font-size: 13px;
  line-height: 1.4;
  font-family: ${({ theme }) => theme.font.mono};
  overflow-wrap: anywhere;
`;

function iconFor(id: ServiceId) {
  if (id === "web") return <GlobeIcon />;
  if (id === "worker") return <CogIcon />;
  return <ClockIcon />;
}

export function ServiceList({
  selected,
  onSelect,
}: {
  selected: ServiceId | "all";
  onSelect: (id: ServiceId | "all") => void;
}) {
  return (
    <Aside>
      <Head>
        <Title>Services</Title>
        <Chip>Sample data</Chip>
      </Head>
      <div role="group" aria-label="Services">
        <All>
          <Button variant={selected === "all" ? "primary" : "secondary"} block aria-pressed={selected === "all"} onClick={() => onSelect("all")}>
            All services
          </Button>
        </All>
        <List>
          {SERVICES.map((service) => {
            const on = selected === service.id;
            return (
              <Item key={service.id} $on={on}>
                <Button variant="ghost" block aria-pressed={on} onClick={() => onSelect(service.id)}>
                  <ServiceBody>
                    {iconFor(service.id)}
                    <Copy>
                      <ServiceName>{service.id}</ServiceName>
                      <Detail>{serviceDetail(service)}</Detail>
                    </Copy>
                    <Badge status={service.status} />
                  </ServiceBody>
                </Button>
              </Item>
            );
          })}
        </List>
      </div>
    </Aside>
  );
}
