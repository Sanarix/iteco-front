"use client";

import { Button } from "antd";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import styled from "styled-components";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

const Page = styled.div`
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 20px 64px;
  box-sizing: border-box;
`;

const Hero = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr);
  gap: 28px;
  align-items: center;
  padding: 28px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    padding: 20px;
  }
`;

const Kicker = styled.div`
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primaryHover};
`;

const Title = styled.h1`
  margin: 0;
  font-size: 40px;
  line-height: 1.15;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.colors.text};

  @media (max-width: 860px) {
    font-size: 32px;
  }
`;

const Lead = styled.p`
  margin: 16px 0 0;
  max-width: 520px;
  font-size: 16px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
`;

const HeroImage = styled.img`
  width: 100%;
  height: 320px;
  object-fit: cover;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.pageBg};

  @media (max-width: 860px) {
    height: 220px;
  }
`;

const Section = styled.section`
  margin-top: 28px;
`;

const SectionTitle = styled.h2`
  margin: 0 0 14px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

const Steps = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.article`
  padding: 18px 18px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const StepNo = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-bottom: 12px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.primary};
  color: #1a1d21;
  font-size: 13px;
  font-weight: 700;
`;

const CardTitle = styled.h3`
  margin: 0 0 8px;
  font-size: 16px;
`;

const CardText = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Split = styled.section`
  display: grid;
  grid-template-columns: minmax(260px, 0.85fr) minmax(0, 1.15fr);
  gap: 20px;
  align-items: center;
  margin-top: 28px;
  padding: 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const SideImage = styled.img`
  width: 100%;
  height: 280px;
  object-fit: cover;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const Footer = styled.footer`
  margin-top: 28px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export function LandingPage() {
  const router = useRouter();
  const { data: user, isFetched } = useCurrentUser();

  useEffect(() => {
    if (isFetched && user) {
      router.replace("/orders");
    }
  }, [isFetched, router, user]);

  return (
    <Page>
      <Hero>
        <div>
          <Kicker>Агрегатор грузоперевозок</Kicker>
          <Title>Соглашения между отправителем и перевозчиком</Title>
          <Lead>
            Intensco — агрегатор грузоперевозок. Компания помогает
            отправителю и перевозчику найти друг друга и договориться,
            на каких условиях поедет груз.
          </Lead>
          <Actions>
            <Button type="primary" size="large" href="/register">
              Начать работу
            </Button>
            <Button size="large" href="/orders">
              Смотреть заказы
            </Button>
          </Actions>
        </div>
        <HeroImage src="/landing/hero.jpg" alt="Фура Intensco на трассе ранним утром" />
      </Hero>

      <Section id="about">
        <SectionTitle>Чем занимается Intensco</SectionTitle>
        <Steps>
          <Card>
            <StepNo>1</StepNo>
            <CardTitle>Груз и машина</CardTitle>
            <CardText>
              Отправителю нужна доставка, перевозчику — загрузка. Intensco
              собирает такие запросы в одном месте.
            </CardText>
          </Card>
          <Card>
            <StepNo>2</StepNo>
            <CardTitle>Условия заранее</CardTitle>
            <CardText>
              Маршрут, срок и цена понятны обеим сторонам до того, как груз
              отправляется в путь.
            </CardText>
          </Card>
          <Card>
            <StepNo>3</StepNo>
            <CardTitle>Соглашение сторон</CardTitle>
            <CardText>
              Перевозка начинается, когда отправитель и перевозчик договорились
              друг с другом.
            </CardText>
          </Card>
        </Steps>
      </Section>

      <Split>
        <SideImage
          src="/landing/agreement.jpg"
          alt="Отправитель и перевозчик сверяют маршрут у фуры"
        />
        <div>
          <SectionTitle>Договорённость о перевозке</SectionTitle>
          <CardText>
            Intensco не возит грузы сама. Компания сводит отправителя и
            перевозчика, чтобы они закрепили условия рейса: кто везёт, куда и
            за какую цену.
          </CardText>
          <Actions>
            <Button type="primary" href="/register">
              Создать аккаунт
            </Button>
          </Actions>
        </div>
      </Split>

      <Footer>Intensco · агрегатор перевозок</Footer>
    </Page>
  );
}
