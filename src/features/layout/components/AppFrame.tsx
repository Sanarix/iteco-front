"use client";

import { Suspense } from "react";
import styled from "styled-components";
import { SiteHeader } from "./SiteHeader";

const Frame = styled.div`
  --site-header-height: 64px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const HeaderFallback = styled.div`
  height: var(--site-header-height);
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Main = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
`;

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <Frame>
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <Main>{children}</Main>
    </Frame>
  );
}
