"use client";

import { useQuery } from "@tanstack/react-query";
import { Button, Tabs } from "antd";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { fetchNotifications, notificationsKey } from "@/features/alerts/api";
import { assignmentNoticesKey, fetchAssignmentNotices } from "@/features/shipments/api";
import { MatchedOrders } from "@/features/alerts/components/MatchedOrders";
import { MyWatches } from "@/features/alerts/components/MyWatches";
import { AccountChats } from "@/features/account/components/AccountChats";
import { UnreadCount } from "@/features/account/components/UnreadCount";
import { totalUnread, useOrderChats } from "@/features/account/useOrderChats";
import { CreateShipmentForm } from "@/features/account/components/CreateShipmentForm";
import { MyResponses } from "@/features/account/components/MyResponses";
import { OwnedShipments } from "@/features/account/components/OwnedShipments";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { roleLabel } from "@/shared/auth/types";

const Page = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  max-width: 1280px;
  min-height: 0;
  margin: 0 auto;
  padding: 24px 20px 24px;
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

const TabLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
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

const CabinetTabs = styled(Tabs)`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;

  .ant-tabs-content-holder {
    flex: 1;
    min-height: 0;
  }

  .ant-tabs-content,
  .ant-tabs-tabpane-active {
    height: 100%;
  }
`;

type CarrierTab = "matches" | "watches" | "responses" | "chats";

function readTab(value: string | null): CarrierTab {
  if (value === "watches" || value === "responses" || value === "chats") {
    return value;
  }
  return "matches";
}

export function AccountPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: user, isFetched } = useCurrentUser();
  const [showForm, setShowForm] = useState(false);
  const tab = readTab(searchParams.get("tab"));
  const notes = useQuery({
    queryKey: notificationsKey,
    queryFn: fetchNotifications,
    enabled: user?.role === "carrier",
  });
  const assignments = useQuery({
    queryKey: assignmentNoticesKey,
    queryFn: fetchAssignmentNotices,
    enabled: user?.role === "carrier",
    refetchInterval: 20_000,
  });
  const chats = useOrderChats(Boolean(user));
  const openChatId = tab === "chats" ? searchParams.get("chat") : null;
  const unreadChats = totalUnread(chats.data, openChatId);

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
      </Header>

      {user.role === "shipper" && tab === "chats" ? (
        <AccountChats />
      ) : user.role === "shipper" ? (
        <>
          <SectionTitle>Мои перевозки</SectionTitle>
          <Stack>
            <Actions>
              <Button type="primary" onClick={() => setShowForm((open) => !open)}>
                {showForm ? "Скрыть форму" : "Добавить перевозку"}
              </Button>
            </Actions>
            {showForm ? <CreateShipmentForm /> : null}
            <OwnedShipments focusOrderId={searchParams.get("order")} />
          </Stack>
        </>
      ) : (
        <CabinetTabs
          activeKey={tab}
          onChange={(key) => {
            const next = new URLSearchParams(searchParams.toString());
            next.set("tab", key);
            if (key !== "matches") {
              next.delete("order");
            }
            if (key !== "chats") {
              next.delete("chat");
            }
            router.replace(`/account?${next.toString()}`);
          }}
          items={[
            {
              key: "matches",
              label: notes.data?.unread
                ? `Заявки (${notes.data.unread})`
                : "Заявки",
              children: (
                <MatchedOrders focusOrderId={searchParams.get("order")} />
              ),
            },
            {
              key: "watches",
              label: "Подписки",
              children: <MyWatches />,
            },
            {
              key: "responses",
              label: assignments.data?.unread
                ? `Отклики (${assignments.data.unread})`
                : "Отклики",
              children: <MyResponses />,
            },
            {
              key: "chats",
              label: (
                <TabLabel>
                  Чаты
                  <UnreadCount count={unreadChats} />
                </TabLabel>
              ),
              children: <AccountChats />,
            },
          ]}
        />
      )}
    </Page>
  );
}
