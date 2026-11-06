"use client";

import { Button } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { CreateShipmentForm } from "@/features/account/components/CreateShipmentForm";
import { MyResponses } from "@/features/account/components/MyResponses";
import { OwnedShipments } from "@/features/account/components/OwnedShipments";
import { useAuthSession, useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { roleLabel } from "@/shared/auth/types";

const Page = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  box-sizing: border-box;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const Meta = styled.div`
  margin-top: 4px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SectionTitle = styled.h2`
  margin: 20px 0 12px;
  font-size: 16px;
  font-weight: 700;
`;

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export function AccountPage() {
  const router = useRouter();
  const { data: user, isFetched } = useCurrentUser();
  const { logout } = useAuthSession();
  const [showForm, setShowForm] = useState(false);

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
      <Header>
        <div>
          <Title>{user.name}</Title>
          <Meta>
            {roleLabel[user.role]} · {user.email}
          </Meta>
        </div>
        <Actions>
          <Button onClick={() => router.push("/")}>К заказам</Button>
          <Button type="text" onClick={logout}>
            Выйти
          </Button>
        </Actions>
      </Header>

      {user.role === "shipper" ? (
        <>
          <SectionTitle>Мои перевозки</SectionTitle>
          <Stack>
            <Actions>
              <Button type="primary" onClick={() => setShowForm((open) => !open)}>
                {showForm ? "Скрыть форму" : "Добавить перевозку"}
              </Button>
            </Actions>
            {showForm ? <CreateShipmentForm /> : null}
            <OwnedShipments />
          </Stack>
        </>
      ) : (
        <>
          <SectionTitle>Мои отклики</SectionTitle>
          <MyResponses />
        </>
      )}
    </Page>
  );
}
