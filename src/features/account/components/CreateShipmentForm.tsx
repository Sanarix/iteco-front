"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, DatePicker, Input, Select } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Formik } from "formik";
import { useState } from "react";
import styled from "styled-components";
import * as Yup from "yup";
import { readApiError } from "@/features/auth/api/authApi";
import { createShipment, ownedOrdersKey } from "@/features/shipments/api";
import { BODY_TYPES, CARGO_TYPES } from "@/shared/orders/catalog";

const Panel = styled.section`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};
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

type FormValues = {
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

const emptyValues: FormValues = {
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

export function CreateShipmentForm() {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: createShipment,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ownedOrdersKey });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return (
    <Formik<FormValues>
      initialValues={emptyValues}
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
          helpers.resetForm();
        } catch (error) {
          setFormError(readApiError(error, "Не удалось добавить перевозку"));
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
        <Panel as="form" onSubmit={handleSubmit}>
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
              Опубликовать
            </Button>
          </Actions>
        </Panel>
      )}
    </Formik>
  );
}
