"use client";

import { useEffect, useRef, type RefObject } from "react";
import styled from "styled-components";
import { APP } from "@/lib/porter/sampleApp";
import { Button } from "./ui";

const Dialog = styled.dialog`
  box-sizing: border-box;
  width: min(440px, calc(100% - 32px));
  max-width: calc(100% - 32px);
  margin: auto;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.bg};
  color: ${({ theme }) => theme.color.text};
  font-family: ${({ theme }) => theme.font.sans};

  &::backdrop {
    background: rgba(0, 0, 0, 0.48);
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Title = styled.h3`
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
`;

const Note = styled.p`
  margin: 0 0 16px;
  font-size: 16px;
  line-height: 1.5;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export function RollbackDialog({
  version,
  onCancel,
  onConfirm,
  restoreFocus,
}: {
  version: string | null;
  onCancel: () => void;
  onConfirm: () => void;
  restoreFocus: RefObject<HTMLElement | null>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (version && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    }
    if (!version && dialog.open) {
      dialog.close();
      restoreFocus.current?.focus();
    }
  }, [version, restoreFocus]);

  return (
    <Dialog
      ref={dialogRef}
      aria-labelledby="pt-rollback-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <Title id="pt-rollback-title">
        {version ? `Roll back ${APP.name} to ${version}?` : "Roll back"}
      </Title>
      <Note>Sample data. This updates the concept view.</Note>
      <Actions>
        <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Confirm rollback
        </Button>
      </Actions>
    </Dialog>
  );
}
