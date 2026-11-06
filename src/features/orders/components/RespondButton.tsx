"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Modal } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styled from "styled-components";
import { readApiError } from "@/features/auth/api/authApi";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { fetchMyResponses, myResponsesKey, sendResponse } from "@/features/shipments/api";
import { formatOrderNumber } from "@/shared/utils/formatOrder";

type Props = {
  orderId: string;
  orderNumber: string;
  variant?: "list" | "card";
};

const ListButton = styled(Button)`
  && {
    font-weight: 600;
    font-size: 12px;
    height: 32px;
    padding-inline: 12px;
    border-radius: 6px;
  }
`;

const CardButton = styled(Button)`
  && {
    font-weight: 700;
    font-size: 13px;
    height: 40px;
    padding-inline: 20px;
    border-radius: 8px;
    letter-spacing: 0.02em;
  }
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export function RespondButton({ orderId, orderNumber, variant = "list" }: Props) {
  const router = useRouter();
  const { message } = App.useApp();
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [price, setPrice] = useState("");
  const responses = useQuery({
    queryKey: myResponsesKey,
    queryFn: fetchMyResponses,
    enabled: user?.role === "carrier",
  });
  const alreadySent = responses.data?.some((item) => item.orderId === orderId) ?? false;

  const mutation = useMutation({
    mutationFn: () =>
      sendResponse(orderId, {
        comment: comment.trim(),
        priceRub: price.trim() ? Number(price) : null,
      }),
    onSuccess: async () => {
      setOpen(false);
      setComment("");
      setPrice("");
      message.success(`Отклик отправлен по заказу ${formatOrderNumber(orderNumber)}`);
      await queryClient.invalidateQueries({ queryKey: myResponsesKey });
    },
    onError: (error) => {
      message.error(readApiError(error, "Не удалось отправить отклик"));
    },
  });

  if (user?.role === "shipper") {
    return null;
  }

  const handleClick = () => {
    if (!user) {
      message.info("Войдите, чтобы откликнуться");
      router.push("/login");
      return;
    }
    if (user.role !== "carrier") {
      message.warning("Откликнуться может перевозчик");
      return;
    }
    setOpen(true);
  };

  const ButtonView = variant === "card" ? CardButton : ListButton;

  return (
    <>
      <ButtonView
        type="primary"
        ghost={variant !== "card"}
        disabled={alreadySent}
        onClick={handleClick}
      >
        {alreadySent ? "ВЫ ОТКЛИКНУЛИСЬ" : "ОТКЛИКНУТЬСЯ"}
      </ButtonView>
      <Modal
        title={`Отклик ${formatOrderNumber(orderNumber)}`}
        open={open}
        okText="Отправить"
        cancelText="Отмена"
        confirmLoading={mutation.isPending}
        onCancel={() => setOpen(false)}
        onOk={() => {
          if (price.trim() && !Number.isInteger(Number(price))) {
            message.error("Укажите цену целым числом");
            return;
          }
          mutation.mutate();
        }}
      >
        <Fields>
          <Input
            placeholder="Ваша цена, ₽"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
          <Input.TextArea
            placeholder="Комментарий"
            value={comment}
            maxLength={500}
            onChange={(event) => setComment(event.target.value)}
          />
        </Fields>
      </Modal>
    </>
  );
}
