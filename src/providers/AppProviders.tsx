"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";
import ruRU from "antd/locale/ru_RU";
import { ThemeProvider } from "styled-components";
import { theme } from "@/lib/theme";
import { QueryProvider } from "./QueryProvider";
import { StoreProvider } from "./StoreProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <QueryProvider>
        <AntdRegistry>
          <ConfigProvider
            locale={ruRU}
            theme={{
              token: {
                colorPrimary: theme.colors.primary,
                borderRadius: 8,
                fontFamily: theme.font.family,
              },
            }}
          >
            <App>
              <ThemeProvider theme={theme}>{children}</ThemeProvider>
            </App>
          </ConfigProvider>
        </AntdRegistry>
      </QueryProvider>
    </StoreProvider>
  );
}
