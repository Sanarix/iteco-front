"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import styled from "styled-components";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { roleLabel } from "@/shared/auth/types";

const Page = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  box-sizing: border-box;
`;

const Title = styled.h1`
  margin: 0 0 16px;
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const Card = styled.section`
  max-width: 480px;
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 14px;

  &:last-child {
    border-bottom: 0;
    padding-bottom: 0;
  }

  &:first-child {
    padding-top: 0;
  }
`;

const Label = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Value = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
  text-align: right;
`;

export function SettingsPage() {
  const router = useRouter();
  const { data: user, isFetched } = useCurrentUser();

  useEffect(() => {
    if (isFetched && !user) {
      router.replace("/login");
    }
  }, [isFetched, router, user]);

  if (!user) {
    return null;
  }

  return (
    <Page>
      <Title>Настройки</Title>
      <Card>
        <Row>
          <Label>Имя</Label>
          <Value>{user.name}</Value>
        </Row>
        <Row>
          <Label>Почта</Label>
          <Value>{user.email}</Value>
        </Row>
        <Row>
          <Label>Роль</Label>
          <Value>{roleLabel[user.role]}</Value>
        </Row>
      </Card>
    </Page>
  );
}
