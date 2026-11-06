"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Popconfirm, Switch } from "antd";
import styled from "styled-components";
import {
  deleteWatch,
  fetchWatches,
  setWatchActive,
  watchesKey,
} from "@/features/alerts/api";
import { describeWatch } from "@/features/alerts/describeWatch";
import { readApiError } from "@/features/auth/api/authApi";

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Card = styled.article<{ $inactive?: boolean }>`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};
  opacity: ${({ $inactive }) => ($inactive ? 0.72 : 1)};
`;

const Title = styled.div`
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
`;

export function MyWatches() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: watchesKey,
    queryFn: fetchWatches,
  });

  const toggle = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      setWatchActive(id, active),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: watchesKey });
    },
    onError: (error) => {
      message.error(readApiError(error, "Не удалось изменить уведомление"));
    },
  });

  const remove = useMutation({
    mutationFn: deleteWatch,
    onSuccess: async () => {
      message.success("Уведомление удалено");
      await queryClient.invalidateQueries({ queryKey: watchesKey });
    },
    onError: (error) => {
      message.error(readApiError(error, "Не удалось удалить уведомление"));
    },
  });

  if (query.isLoading) {
    return <Card>Загружаем подписки…</Card>;
  }

  if (query.isError) {
    return <Card>Не удалось загрузить подписки.</Card>;
  }

  if (!query.data?.length) {
    return (
      <Card>
        Подписок пока нет. Их можно создать на странице заказов кнопкой «Следить
        за заявками».
      </Card>
    );
  }

  return (
    <List>
      {query.data.map((watch) => (
        <Card key={watch.id} $inactive={!watch.active}>
          <Title>{describeWatch(watch)}</Title>
          <Actions>
            <Switch
              checked={watch.active}
              checkedChildren="вкл"
              unCheckedChildren="выкл"
              loading={toggle.isPending && toggle.variables?.id === watch.id}
              onChange={(active) => toggle.mutate({ id: watch.id, active })}
            />
            <Popconfirm
              title="Удалить уведомление?"
              okText="Удалить"
              cancelText="Отмена"
              onConfirm={() => remove.mutate(watch.id)}
            >
              <Button type="text" danger loading={remove.isPending && remove.variables === watch.id}>
                Удалить
              </Button>
            </Popconfirm>
          </Actions>
        </Card>
      ))}
    </List>
  );
}
