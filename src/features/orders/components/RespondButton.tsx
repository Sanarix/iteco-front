"use client";

import { App, Button } from "antd";
import styled from "styled-components";
import { formatOrderNumber } from "@/shared/utils/formatOrder";

type Props = {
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

export function RespondButton({ orderNumber, variant = "list" }: Props) {
  const { message } = App.useApp();

  const handleClick = () => {
    message.success(
      `Отклик отправлен по заказу ${formatOrderNumber(orderNumber)}`,
    );
  };

  if (variant === "card") {
    return (
      <CardButton type="primary" onClick={handleClick}>
        ОТКЛИКНУТЬСЯ
      </CardButton>
    );
  }

  return (
    <ListButton type="primary" ghost onClick={handleClick}>
      ОТКЛИКНУТЬСЯ
    </ListButton>
  );
}
