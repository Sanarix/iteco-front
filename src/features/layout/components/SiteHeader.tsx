"use client";

import { CloseOutlined, DownOutlined, MenuOutlined } from "@ant-design/icons";
import { Dropdown } from "antd";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { UnreadCount } from "@/features/account/components/UnreadCount";
import { useChatStream } from "@/features/account/useChatStream";
import { totalUnread, useOrderChats } from "@/features/account/useOrderChats";
import { NotificationBell } from "@/features/alerts/components/NotificationBell";
import { useAuthSession, useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 300;
  height: var(--site-header-height);
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Inner = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Logo = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-right: 12px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
`;

const Mark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.primary};
  color: #1a1d21;
  font-size: 15px;
  font-weight: 800;
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 4px;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)<{ $active?: boolean }>`
  padding: 8px 12px;
  border-radius: 8px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.text : theme.colors.textSecondary};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.pageBg : "transparent"};
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Auth = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;

  @media (max-width: 768px) {
    display: none;
  }
`;

const AccountButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 8px;
  background: ${({ $active, theme }) =>
    $active ? theme.colors.pageBg : "transparent"};
  color: ${({ theme }) => theme.colors.text};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.accentBlue};
  }
`;

const MenuRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const MenuButtonWrap = styled.span`
  position: relative;
  display: none;

  @media (max-width: 768px) {
    display: inline-flex;
  }
`;

const FloatCount = styled.span`
  position: absolute;
  top: -6px;
  right: -6px;
  z-index: 1;
  pointer-events: none;
`;

const MenuSection = styled.div`
  padding: 12px 8px 4px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const GhostLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    border-color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const PrimaryLink = styled(GhostLink)`
  border-color: transparent;
  background: ${({ theme }) => theme.colors.primary};
  color: #1a1d21;

  &:hover {
    border-color: transparent;
    background: ${({ theme }) => theme.colors.primaryHover};
  }
`;

const LogoutButton = styled.button`
  height: 32px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const MobileTools = styled.div`
  display: none;
  align-items: center;
  gap: 8px;
  margin-left: auto;

  @media (max-width: 768px) {
    display: flex;
  }
`;

const MenuButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
`;

const Backdrop = styled.button`
  position: fixed;
  z-index: 280;
  inset: var(--site-header-height) 0 0;
  border: 0;
  background: rgba(17, 24, 39, 0.28);
  cursor: pointer;

  @media (min-width: 769px) {
    display: none;
  }
`;

const Menu = styled.div`
  position: fixed;
  z-index: 290;
  top: var(--site-header-height);
  right: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 16px 16px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadow.card};

  @media (min-width: 769px) {
    display: none;
  }
`;

const MenuLink = styled(Link)<{ $active?: boolean }>`
  padding: 12px 8px;
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.pageBg : "transparent"};
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
`;

const MenuActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
`;

const WideLink = styled(GhostLink)`
  width: 100%;
  height: 40px;
`;

const WidePrimary = styled(PrimaryLink)`
  width: 100%;
  height: 40px;
`;

const WideLogout = styled(LogoutButton)`
  width: 100%;
  height: 40px;
`;

export function SiteHeader() {
  const pathname = usePathname();
  const { data: user, isFetched, isLoading } = useCurrentUser();
  const { logout } = useAuthSession();
  const [open, setOpen] = useState(false);
  const ready = isFetched && !isLoading;
  const searchParams = useSearchParams();
  const ordersActive = pathname.startsWith("/orders");
  const aboutActive = pathname.startsWith("/about");
  const accountActive = pathname.startsWith("/account");
  const settingsActive = pathname.startsWith("/settings");
  const chatsActive = accountActive && searchParams.get("tab") === "chats";
  const shipmentsActive = accountActive && !chatsActive;
  const openChatId = chatsActive ? searchParams.get("chat") : null;
  const signedIn = Boolean(ready && user);
  useChatStream(signedIn);
  const chats = useOrderChats(signedIn);
  const unreadChats = totalUnread(chats.data, openChatId);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <Bar>
        <Inner>
          <Logo href={user ? "/orders" : "/"}>
            <Mark>I</Mark>
            Intensco
          </Logo>
          <Nav>
            <NavLink href="/orders" $active={ordersActive}>
              Заказы
            </NavLink>
            <NavLink href="/about" $active={aboutActive}>
              О компании
            </NavLink>
          </Nav>
          <Auth>
            {ready && !user ? (
              <>
                <GhostLink href="/login">Войти</GhostLink>
                <PrimaryLink href="/register">Регистрация</PrimaryLink>
              </>
            ) : null}
            {ready && user ? (
              <>
                <Dropdown
                  menu={{
                    selectedKeys: [
                      settingsActive ? "settings" : "",
                      shipmentsActive ? "account" : "",
                      chatsActive ? "chats" : "",
                    ].filter(Boolean),
                    items: [
                      {
                        key: "settings",
                        label: <Link href="/settings">Настройки</Link>,
                      },
                      {
                        key: "account",
                        label: <Link href="/account">Мои перевозки</Link>,
                      },
                      {
                        key: "chats",
                        label: (
                          <Link href="/account?tab=chats">
                            <MenuRow>
                              Чаты
                              <UnreadCount count={unreadChats} />
                            </MenuRow>
                          </Link>
                        ),
                      },
                    ],
                  }}
                  trigger={["click"]}
                  placement="bottomRight"
                >
                  <AccountButton
                    type="button"
                    $active={accountActive || settingsActive}
                  >
                    <MenuRow>
                      Личный кабинет
                      <UnreadCount count={unreadChats} />
                    </MenuRow>
                    <DownOutlined />
                  </AccountButton>
                </Dropdown>
                <NotificationBell />
                <LogoutButton type="button" onClick={logout}>
                  Выйти
                </LogoutButton>
              </>
            ) : null}
          </Auth>
          <MobileTools>
            {ready && user ? <NotificationBell /> : null}
            <MenuButtonWrap>
              <MenuButton
                type="button"
                aria-label={
                  unreadChats > 0
                    ? `${open ? "Закрыть меню" : "Открыть меню"}, непрочитанных в чатах: ${unreadChats}`
                    : open
                      ? "Закрыть меню"
                      : "Открыть меню"
                }
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? <CloseOutlined /> : <MenuOutlined />}
              </MenuButton>
              <FloatCount>
                <UnreadCount count={unreadChats} />
              </FloatCount>
            </MenuButtonWrap>
          </MobileTools>
        </Inner>
      </Bar>
      {open ? (
        <>
          <Backdrop type="button" aria-label="Закрыть меню" onClick={close} />
          <Menu>
            <MenuLink href="/orders" $active={ordersActive}>
              Заказы
            </MenuLink>
            <MenuLink href="/about" $active={aboutActive}>
              О компании
            </MenuLink>
            {ready && user ? (
              <>
                <MenuSection>Личный кабинет</MenuSection>
                <MenuLink href="/settings" $active={settingsActive} onClick={close}>
                  Настройки
                </MenuLink>
                <MenuLink href="/account" $active={shipmentsActive} onClick={close}>
                  Мои перевозки
                </MenuLink>
                <MenuLink href="/account?tab=chats" $active={chatsActive} onClick={close}>
                  <MenuRow>
                    Чаты
                    <UnreadCount count={unreadChats} />
                  </MenuRow>
                </MenuLink>
              </>
            ) : null}
            <MenuActions>
              {ready && !user ? (
                <>
                  <WideLink href="/login">Войти</WideLink>
                  <WidePrimary href="/register">Регистрация</WidePrimary>
                </>
              ) : null}
              {ready && user ? (
                <WideLogout
                  type="button"
                  onClick={() => {
                    close();
                    logout();
                  }}
                >
                  Выйти
                </WideLogout>
              ) : null}
            </MenuActions>
          </Menu>
        </>
      ) : null}
    </>
  );
}
