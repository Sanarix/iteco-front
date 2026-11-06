"use client";

import { Button } from "antd";
import Link from "next/link";
import styled from "styled-components";
import { useAuthSession, useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const NameLink = styled(Link)`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.accentBlue};
  }
`;

const LoginLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 15px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
`;

export function AccountMenu() {
  const { data: user, isLoading, isFetched } = useCurrentUser();
  const { logout } = useAuthSession();

  if (!isFetched || isLoading) {
    return null;
  }

  if (!user) {
    return <LoginLink href="/login">Войти</LoginLink>;
  }

  return (
    <Row>
      <NameLink href="/account">{user.name}</NameLink>
      <Button type="text" onClick={logout}>
        Выйти
      </Button>
    </Row>
  );
}
