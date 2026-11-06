"use client";

import { SwapOutlined } from "@ant-design/icons";
import { Button, DatePicker, Input } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Formik } from "formik";
import styled from "styled-components";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  applyFilters,
  resetFilters,
} from "@/features/orders/store/ordersUiSlice";
import { emptyOrderFilters, type OrderFilters } from "@/shared/types/order";
import { WatchButton } from "@/features/alerts/components/WatchButton";
import { filterSchema } from "@/features/orders/validation/filterSchema";

const Panel = styled.section`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const TopRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const RouteRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr 160px 160px auto auto;
  gap: 10px;
  align-items: end;

  @media (max-width: 1100px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

const Label = styled.label`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const SwapWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 4px;
`;

const ResetLink = styled.button`
  border: none;
  background: none;
  padding: 8px 4px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.accentBlue};
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
`;

function toFormDate(value: string): Dayjs | null {
  return value ? dayjs(value) : null;
}

export function OrderFiltersForm() {
  const dispatch = useAppDispatch();
  const applied = useAppSelector((state) => state.ordersUi.appliedFilters);

  return (
    <Formik<OrderFilters>
      initialValues={applied}
      enableReinitialize
      validationSchema={filterSchema}
      onSubmit={(values) => {
        dispatch(applyFilters(values));
      }}
    >
      {({
        values,
        errors,
        touched,
        setFieldValue,
        handleChange,
        handleSubmit,
        resetForm,
      }) => {
        const swapRoute = () => {
          const from = values.from;
          setFieldValue("from", values.to);
          setFieldValue("to", from);
        };

        const onReset = () => {
          resetForm({ values: emptyOrderFilters });
          dispatch(resetFilters());
        };

        return (
          <Panel as="form" onSubmit={handleSubmit}>
            <TopRow>
              <Field>
                <Label htmlFor="search">Поиск грузов</Label>
                <Input
                  id="search"
                  name="search"
                  placeholder="Город, груз или № заказа"
                  value={values.search}
                  onChange={handleChange}
                  status={touched.search && errors.search ? "error" : undefined}
                  allowClear
                />
              </Field>
              <ResetLink type="button" onClick={onReset}>
                Сбросить фильтры
              </ResetLink>
              <Button type="primary" htmlType="submit" size="large">
                Найти
              </Button>
            </TopRow>

            <RouteRow>
              <Field>
                <Label htmlFor="from">Откуда</Label>
                <Input
                  id="from"
                  name="from"
                  placeholder="Населённый пункт"
                  value={values.from}
                  onChange={handleChange}
                  allowClear
                />
              </Field>
              <SwapWrap>
                <Button
                  type="text"
                  icon={<SwapOutlined />}
                  aria-label="Поменять местами"
                  onClick={swapRoute}
                />
              </SwapWrap>
              <Field>
                <Label htmlFor="to">Куда</Label>
                <Input
                  id="to"
                  name="to"
                  placeholder="Населённый пункт"
                  value={values.to}
                  onChange={handleChange}
                  allowClear
                />
              </Field>
              <Field>
                <Label>Дата</Label>
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD.MM.YYYY"
                  placeholder="Дата погрузки"
                  value={toFormDate(values.loadingDate)}
                  onChange={(date) =>
                    setFieldValue(
                      "loadingDate",
                      date ? date.format("YYYY-MM-DD") : "",
                    )
                  }
                  allowClear
                />
              </Field>
              <Field>
                <Label htmlFor="distanceMax">Дистанция</Label>
                <Input
                  id="distanceMax"
                  name="distanceMax"
                  placeholder="до, км"
                  value={values.distanceMax}
                  onChange={handleChange}
                  status={
                    touched.distanceMax && errors.distanceMax ? "error" : undefined
                  }
                  allowClear
                />
              </Field>
            </RouteRow>
            <WatchButton
              defaults={{
                from: values.from,
                to: values.to,
                loadingDate: values.loadingDate,
                distanceMax: values.distanceMax,
              }}
            />
          </Panel>
        );
      }}
    </Formik>
  );
}
