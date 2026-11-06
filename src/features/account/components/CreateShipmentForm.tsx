"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, DatePicker, Input, Select } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Formik } from "formik";
import { useState } from "react";
import styled from "styled-components";
import * as Yup from "yup";
import { readApiError } from "@/features/auth/api/authApi";
import { createShipment, ownedOrdersKey, updateShipment } from "@/features/shipments/api";
import type { OwnedOrder } from "@/features/shipments/types";
import { BODY_TYPES, CARGO_TYPES } from "@/shared/orders/catalog";

const Panel = styled.form<{ $plain?: boolean }>`
  padding: ${({ $plain }) => ($plain ? "0" : "16px 20px")};
  background: ${({ $plain, theme }) => ($plain ? "transparent" : theme.colors.surface)};
  border: ${({ $plain, theme }) =>
    $plain ? "0" : `1px solid ${theme.colors.border}`};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ $plain, theme }) => ($plain ? "none" : theme.shadow.card)};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 160px 160px;
  gap: 10px;
  align-items: end;

  @media (max-width: 900px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ErrorText = styled.div`
  color: #b42318;
  font-size: 13px;
  margin-top: 8px;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
`;

export type ShipmentFormValues = {
  fromLabel: string;
  toLabel: string;
  distanceKm: string;
  cargoType: string;
  weightT: string;
  volumeM3: string;
  loadingAt: string;
  bodyType: string;
  priceRub: string;
};

type Props = {
  shipmentId?: string;
  initialValues?: ShipmentFormValues;
  submitLabel?: string;
  plain?: boolean;
  onDone?: () => void;
};

const schema = Yup.object({
  fromLabel: Yup.string().trim().min(2, "Укажите откуда").required("Укажите откуда"),
  toLabel: Yup.string().trim().min(2, "Укажите куда").required("Укажите куда"),
  distanceKm: Yup.string()
    .required("Укажите дистанцию")
    .test("km", "Укажите дистанцию в километрах", (value) => {
      const parsed = Number(value);
      return Number.isInteger(parsed) && parsed >= 1 && parsed <= 10000;
    }),
  cargoType: Yup.string().required("Выберите тип груза"),
  weightT: Yup.string()
    .required("Укажите вес")
    .test("weight", "Укажите вес", (value) => {
      const parsed = Number(value);
      return parsed > 0 && parsed <= 100;
    }),
  volumeM3: Yup.string()
    .required("Укажите объём")
    .test("volume", "Укажите объём", (value) => {
      const parsed = Number(value);
      return parsed > 0 && parsed <= 200;
    }),
  loadingAt: Yup.string().required("Укажите дату погрузки"),
  bodyType: Yup.string().required("Выберите тип кузова"),
  priceRub: Yup.string()
    .required("Укажите цену")
    .test("price", "Укажите цену", (value) => {
      const parsed = Number(value);
      return Number.isInteger(parsed) && parsed >= 1;
    }),
});

const emptyValues: ShipmentFormValues = {
  fromLabel: "",
  toLabel: "",
  distanceKm: "",
  cargoType: "",
  weightT: "",
  volumeM3: "",
  loadingAt: "",
  bodyType: "",
  priceRub: "",
};

export function shipmentToFormValues(order: OwnedOrder): ShipmentFormValues {
  return {
    fromLabel: order.from.label,
    toLabel: order.to.label,
    distanceKm: String(order.distanceKm),
    cargoType: order.cargoType,
    weightT: String(order.weightT),
    volumeM3: String(order.volumeM3),
    loadingAt: order.loadingAt,
    bodyType: order.bodyType,
    priceRub: String(order.priceRub),
  };
}

export function CreateShipmentForm({
  shipmentId,
  initialValues,
  submitLabel = "Опубликовать",
  plain = false,
  onDone,
}: Props) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (input: Parameters<typeof createShipment>[0]) =>
      shipmentId ? updateShipment(shipmentId, input) : createShipment(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ownedOrdersKey });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return (
    <Formik<ShipmentFormValues>
      initialValues={initialValues ?? emptyValues}
      validationSchema={schema}
      onSubmit={async (values, helpers) => {
        setFormError(null);
        try {
          await mutation.mutateAsync({
            fromLabel: values.fromLabel.trim(),
            toLabel: values.toLabel.trim(),
            distanceKm: Number(values.distanceKm),
            cargoType: values.cargoType,
            weightT: Number(values.weightT),
            volumeM3: Number(values.volumeM3),
            loadingAt: values.loadingAt,
            bodyType: values.bodyType,
            priceRub: Number(values.priceRub),
          });
          if (!shipmentId) {
            helpers.resetForm();
          }
          onDone?.();
        } catch (error) {
          setFormError(
            readApiError(
              error,
              shipmentId ? "Не удалось сохранить перевозку" : "Не удалось добавить перевозку",
            ),
          );
          helpers.setSubmitting(false);
        }
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
        isSubmitting,
      }) => (
        <Panel $plain={plain} onSubmit={handleSubmit}>
          <Grid>
            <Field>
              Откуда
              <Input
                name="fromLabel"
                placeholder="Город, регион"
                value={values.fromLabel}
                onChange={handleChange}
                onBlur={handleBlur}
                status={touched.fromLabel && errors.fromLabel ? "error" : undefined}
              />
            </Field>
            <Field>
              Куда
              <Input
                name="toLabel"
                placeholder="Город, регион"
                value={values.toLabel}
                onChange={handleChange}
                onBlur={handleBlur}
                status={touched.toLabel && errors.toLabel ? "error" : undefined}
              />
            </Field>
            <Field>
              Дата погрузки
              <DatePicker
                style={{ width: "100%" }}
                format="DD.MM.YYYY"
                placeholder="Дата"
                value={values.loadingAt ? dayjs(values.loadingAt) : null}
                onChange={(date: Dayjs | null) =>
                  setFieldValue("loadingAt", date ? date.startOf("day").toISOString() : "")
                }
              />
            </Field>
            <Field>
              Дистанция, км
              <Input
                name="distanceKm"
                value={values.distanceKm}
                onChange={handleChange}
                onBlur={handleBlur}
                status={touched.distanceKm && errors.distanceKm ? "error" : undefined}
              />
            </Field>
            <Field>
              Тип груза
              <Select
                value={values.cargoType || undefined}
                placeholder="Груз"
                options={CARGO_TYPES.map((item) => ({ value: item, label: item }))}
                onChange={(value) => setFieldValue("cargoType", value)}
                status={touched.cargoType && errors.cargoType ? "error" : undefined}
              />
            </Field>
            <Field>
              Кузов
              <Select
                value={values.bodyType || undefined}
                placeholder="Кузов"
                options={BODY_TYPES.map((item) => ({ value: item, label: item }))}
                onChange={(value) => setFieldValue("bodyType", value)}
                status={touched.bodyType && errors.bodyType ? "error" : undefined}
              />
            </Field>
            <Field>
              Вес, т
              <Input
                name="weightT"
                value={values.weightT}
                onChange={handleChange}
                onBlur={handleBlur}
                status={touched.weightT && errors.weightT ? "error" : undefined}
              />
            </Field>
            <Field>
              Объём, м³
              <Input
                name="volumeM3"
                value={values.volumeM3}
                onChange={handleChange}
                onBlur={handleBlur}
                status={touched.volumeM3 && errors.volumeM3 ? "error" : undefined}
              />
            </Field>
            <Field>
              Цена, ₽
              <Input
                name="priceRub"
                value={values.priceRub}
                onChange={handleChange}
                onBlur={handleBlur}
                status={touched.priceRub && errors.priceRub ? "error" : undefined}
              />
            </Field>
          </Grid>
          {formError ? <ErrorText>{formError}</ErrorText> : null}
          <Actions>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>
              {submitLabel}
            </Button>
          </Actions>
        </Panel>
      )}
    </Formik>
  );
}
