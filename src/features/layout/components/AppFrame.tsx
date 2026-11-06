"use client";

import styled from "styled-components";
import { SiteHeader } from "./SiteHeader";

const Frame = styled.div`
  --site-header-height: 64px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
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
      <SiteHeader />
      <Main>{children}</Main>
    </Frame>
  );
}
