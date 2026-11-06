"use client";

import styled from "styled-components";

const Bubble = styled.span`
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.accentBlue};
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
`;

export function UnreadCount({ count }: { count: number }) {
  if (count <= 0) {
    return null;
  }
  return <Bubble>{count > 99 ? "99+" : count}</Bubble>;
}
