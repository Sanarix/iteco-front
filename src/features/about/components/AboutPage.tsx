"use client";

import styled from "styled-components";

const OFFICE = {
  lat: 55.72217,
  lon: 37.651496,
};

const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${OFFICE.lon - 0.008}%2C${OFFICE.lat - 0.005}%2C${OFFICE.lon + 0.008}%2C${OFFICE.lat + 0.005}&layer=mapnik&marker=${OFFICE.lat}%2C${OFFICE.lon}`;

const mapLink = `https://www.openstreetmap.org/?mlat=${OFFICE.lat}&mlon=${OFFICE.lon}#map=17/${OFFICE.lat}/${OFFICE.lon}`;

const Page = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  box-sizing: border-box;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const Intro = styled.div`
  max-width: 760px;
  margin: 10px 0 20px;
`;

const Paragraph = styled.p`
  margin: 0 0 12px;
  font-size: 15px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.textSecondary};

  &:last-child {
    margin-bottom: 0;
  }
`;

const Audiences = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px 40px;
  margin-bottom: 28px;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const AudienceTitle = styled.h2`
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const AudienceText = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
  gap: 16px;
  align-items: stretch;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.section`
  padding: 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const CardTitle = styled.h2`
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 700;
`;

const Rows = styled.dl`
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
`;

const Row = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const Label = styled.dt`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Value = styled.dd`
  margin: 0;
  font-size: 15px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.text};

  a {
    color: ${({ theme }) => theme.colors.accentBlue};
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const MapCard = styled(Card)`
  display: flex;
  flex-direction: column;
  padding: 12px;
`;

const MapFrame = styled.iframe`
  width: 100%;
  height: 420px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.pageBg};

  @media (max-width: 860px) {
    height: 320px;
  }
`;

const MapCaption = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 10px;
  padding: 0 8px 4px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};

  a {
    color: ${({ theme }) => theme.colors.accentBlue};
    font-weight: 600;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

export function AboutPage() {
  return (
    <Page>
      <Title>О компании</Title>
      <Intro>
        <Paragraph>
          Intensco — онлайн-площадка автомобильных грузоперевозок.
          Грузоотправитель публикует заявку на рейс, перевозчик предлагает
          ставку и условия. Стороны согласуют исполнителя на сайте, без
          обзвона транспортных компаний и поиска загрузки по разрозненным
          контактам.
        </Paragraph>
        <Paragraph>
          Площадка не перевозит грузы собственным транспортом и не подменяет
          договор между сторонами. Intensco собирает открытые заявки в одном
          списке и фиксирует порядок работы: разместить рейс, получить отклики,
          назначить перевозчика.
        </Paragraph>
      </Intro>
      <Audiences>
        <section>
          <AudienceTitle>Грузоотправителям</AudienceTitle>
          <AudienceText>
            Размещайте заявку с маршрутом, параметрами груза, датой погрузки и
            типом кузова. Сравнивайте отклики по цене и комментарию и
            закрепляйте перевозчика, который выполнит рейс.
          </AudienceText>
        </section>
        <section>
          <AudienceTitle>Перевозчикам</AudienceTitle>
          <AudienceText>
            Открытые заявки собраны в общей ленте. Отберите направление, дату и
            расстояние, откликнитесь со своей ставкой и берите рейсы под свой
            транспорт вместо ручного поиска загрузки.
          </AudienceText>
        </section>
      </Audiences>
      <Layout>
        <Card>
          <CardTitle>Контакты</CardTitle>
          <Rows>
            <Row>
              <Label>Адрес</Label>
              <Value>
                115114, Москва, Дербеневская набережная, 7, строение 22
                <br />
                бизнес-центр «Новоспасский», 4 этаж
              </Value>
            </Row>
            <Row>
              <Label>Метро</Label>
              <Value>Павелецкая, около 15 минут пешком</Value>
            </Row>
            <Row>
              <Label>Телефон</Label>
              <Value>
                <a href="tel:+74951284015">+7 (495) 128-40-15</a>
              </Value>
            </Row>
            <Row>
              <Label>Почта</Label>
              <Value>
                <a href="mailto:office@intensco.ru">office@intensco.ru</a>
              </Value>
            </Row>
            <Row>
              <Label>Часы работы</Label>
              <Value>Понедельник–пятница, 9:00–18:00</Value>
            </Row>
          </Rows>
        </Card>
        <MapCard>
          <MapFrame
            title="Офис Intensco на карте"
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <MapCaption>
            <span>Офис Intensco</span>
            <a href={mapLink} target="_blank" rel="noreferrer">
              Открыть карту
            </a>
          </MapCaption>
        </MapCard>
      </Layout>
    </Page>
  );
}
