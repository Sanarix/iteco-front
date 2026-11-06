"use client";

import { BellOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App, Button, DatePicker, Input, Modal, Select } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Formik } from "formik";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import styled from "styled-components";
import * as Yup from "yup";
import { createWatch, notificationsKey, watchesKey } from "@/features/alerts/api";
import type { WatchInput } from "@/features/alerts/types";
import { readApiError } from "@/features/auth/api/authApi";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { BODY_TYPES, CARGO_TYPES } from "@/shared/orders/catalog";
import { useAppSelector } from "@/store/hooks";

const Wrap = styled.div<{ $align: "end" | "center" }>`
  display: flex;
  flex-direction: column;
  align-items: ${({ $align }) => ($align === "center" ? "center" : "flex-end")};
  gap: 8px;
  margin-top: ${({ $align }) => ($align === "end" ? "12px" : "0")};
`;

const Hint = styled.p`
  margin: 0;
  max-width: 460px;
  font-size: 14px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Note = styled.p`
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 12px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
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

const FieldError = styled.span`
  color: #b42318;
  font-size: 12px;
`;

const ErrorText = styled.div`
  margin-top: 8px;
  color: #b42318;
  font-size: 13px;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
`;

type FormValues = {
  from: string;
  to: string;
  cargoType: string;
  bodyType: string;
  loadingDate: string;
  distanceMax: string;
  weightMin: string;
  weightMax: string;
  volumeMin: string;
  volumeMax: string;
  priceMin: string;
};

export type WatchDefaults = {
  from: string;
  to: string;
  loadingDate: string;
  distanceMax: string;
};

type Props = {
  defaults?: WatchDefaults;
  placement?: "filters" | "empty";
};

function filled(value: string): boolean {
  return value.trim().length > 0;
}

function hasCriteria(values: FormValues): boolean {
  return (
    filled(values.from) ||
    filled(values.to) ||
    filled(values.cargoType) ||
    filled(values.bodyType) ||
    filled(values.loadingDate) ||
    filled(values.distanceMax) ||
    filled(values.weightMin) ||
    filled(values.weightMax) ||
    filled(values.volumeMin) ||
    filled(values.volumeMax) ||
    filled(values.priceMin)
  );
}

function optionalPlace() {
  return Yup.string()
    .trim()
    .max(120, "Слишком длинное значение")
    .test("short", "Укажите хотя бы 2 символа", (value) => {
      const trimmed = value?.trim() ?? "";
      return trimmed.length === 0 || trimmed.length >= 2;
    });
}

function optionalDecimal(max: number, message: string) {
  return Yup.string().test("num", message, (value) => {
    if (!value?.trim()) {
      return true;
    }
    const parsed = Number(value.trim().replace(",", "."));
    return Number.isFinite(parsed) && parsed > 0 && parsed <= max;
  });
}

function optionalInt(max: number, message: string) {
  return Yup.string().test("int", message, (value) => {
    if (!value?.trim()) {
      return true;
    }
    const parsed = Number(value.trim().replace(",", "."));
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= max;
  });
}

const schema = Yup.object({
  from: optionalPlace(),
  to: optionalPlace(),
  cargoType: Yup.string(),
  bodyType: Yup.string(),
  loadingDate: Yup.string(),
  distanceMax: optionalInt(10000, "Укажите дистанцию в километрах"),
  weightMin: optionalDecimal(100, "Укажите вес").test(
    "order",
    "Вес «от» больше веса «до»",
    function (this: Yup.TestContext, value) {
      const maxRaw = String((this.parent as FormValues).weightMax ?? "");
      if (!value?.trim() || !maxRaw.trim()) {
        return true;
      }
      const min = Number(value.trim().replace(",", "."));
      const max = Number(maxRaw.trim().replace(",", "."));
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        return true;
      }
      return min <= max;
    },
  ),
  weightMax: optionalDecimal(100, "Укажите вес"),
  volumeMin: optionalDecimal(200, "Укажите объём").test(
    "order",
    "Объём «от» больше объёма «до»",
    function (this: Yup.TestContext, value) {
      const maxRaw = String((this.parent as FormValues).volumeMax ?? "");
      if (!value?.trim() || !maxRaw.trim()) {
        return true;
      }
      const min = Number(value.trim().replace(",", "."));
      const max = Number(maxRaw.trim().replace(",", "."));
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        return true;
      }
      return min <= max;
    },
  ),
  volumeMax: optionalDecimal(200, "Укажите объём"),
  priceMin: optionalInt(100_000_000, "Укажите цену"),
});

function parseNum(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (!trimmed) {
    return null;
  }
  return Number(trimmed);
}

function toInput(values: FormValues): WatchInput {
  return {
    from: values.from.trim(),
    to: values.to.trim(),
    cargoType: values.cargoType,
    bodyType: values.bodyType,
    loadingDate: values.loadingDate,
    distanceMax: parseNum(values.distanceMax),
    weightMin: parseNum(values.weightMin),
    weightMax: parseNum(values.weightMax),
    volumeMin: parseNum(values.volumeMin),
    volumeMax: parseNum(values.volumeMax),
    priceMin: parseNum(values.priceMin),
  };
}

function buildInitial(defaults?: WatchDefaults): FormValues {
  return {
    from: defaults?.from ?? "",
    to: defaults?.to ?? "",
    cargoType: "",
    bodyType: "",
    loadingDate: defaults?.loadingDate ?? "",
    distanceMax: defaults?.distanceMax ?? "",
    weightMin: "",
    weightMax: "",
    volumeMin: "",
    volumeMax: "",
    priceMin: "",
  };
}

function FieldBlock({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <Field>
      {label}
      {children}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  );
}

export function WatchButton({ defaults, placement = "filters" }: Props) {
  const router = useRouter();
  const { message } = App.useApp();
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();
  const applied = useAppSelector((state) => state.ordersUi.appliedFilters);
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const seed = defaults ?? {
    from: applied.from,
    to: applied.to,
    loadingDate: applied.loadingDate,
    distanceMax: applied.distanceMax,
  };

  const mutation = useMutation({
    mutationFn: createWatch,
    onSuccess: async () => {
      setOpen(false);
      message.success("Уведомление включено. Новая заявка появится в кабинете");
      await queryClient.invalidateQueries({ queryKey: watchesKey });
      await queryClient.invalidateQueries({ queryKey: notificationsKey });
    },
    onError: (error) => {
      setFormError(readApiError(error, "Не удалось включить уведомление"));
    },
  });

  if (user?.role === "shipper") {
    return null;
  }

  const openForm = () => {
    if (!user) {
      message.info("Войдите как перевозчик, чтобы следить за заявками");
      router.push("/login");
      return;
    }
    setFormError(null);
    setOpen(true);
  };

  return (
    <Wrap $align={placement === "empty" ? "center" : "end"}>
      {placement === "empty" ? (
        <Hint>
          Включите уведомление — сообщим, когда появится заявка с нужным
          направлением, грузом, кузовом, датой, весом или ценой.
        </Hint>
      ) : null}
      <Button icon={<BellOutlined />} onClick={openForm}>
        Следить за заявками
      </Button>
      <Modal
        title="Уведомление о новой заявке"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnHidden
        width={720}
      >
        <Formik<FormValues>
          initialValues={buildInitial(seed)}
          validationSchema={schema}
          onSubmit={(values) => {
            if (!hasCriteria(values)) {
              setFormError("Укажите хотя бы один параметр");
              return;
            }
            setFormError(null);
            mutation.mutate(toInput(values));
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
          }) => (
            <form onSubmit={handleSubmit}>
              <Note>
                Сообщим в кабинете, когда грузоотправитель опубликует подходящую
                заявку. Пустое поле означает «любое значение».
              </Note>
              <Grid>
                <FieldBlock label="Откуда" error={touched.from ? errors.from : undefined}>
                  <Input
                    name="from"
                    placeholder="Любой пункт"
                    value={values.from}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.from && errors.from ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock label="Куда" error={touched.to ? errors.to : undefined}>
                  <Input
                    name="to"
                    placeholder="Любой пункт"
                    value={values.to}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.to && errors.to ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock label="Тип груза">
                  <Select
                    value={values.cargoType || undefined}
                    placeholder="Любой"
                    allowClear
                    options={CARGO_TYPES.map((item) => ({ value: item, label: item }))}
                    onChange={(value) => setFieldValue("cargoType", value ?? "")}
                  />
                </FieldBlock>
                <FieldBlock label="Тип кузова">
                  <Select
                    value={values.bodyType || undefined}
                    placeholder="Любой"
                    allowClear
                    options={BODY_TYPES.map((item) => ({ value: item, label: item }))}
                    onChange={(value) => setFieldValue("bodyType", value ?? "")}
                  />
                </FieldBlock>
                <FieldBlock label="Дата погрузки">
                  <DatePicker
                    style={{ width: "100%" }}
                    format="DD.MM.YYYY"
                    placeholder="Любая дата"
                    value={values.loadingDate ? dayjs(values.loadingDate) : null}
                    onChange={(date: Dayjs | null) =>
                      setFieldValue("loadingDate", date ? date.format("YYYY-MM-DD") : "")
                    }
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock
                  label="Дистанция до, км"
                  error={touched.distanceMax ? errors.distanceMax : undefined}
                >
                  <Input
                    name="distanceMax"
                    placeholder="не важно"
                    inputMode="numeric"
                    value={values.distanceMax}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.distanceMax && errors.distanceMax ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock
                  label="Вес от, т"
                  error={touched.weightMin ? errors.weightMin : undefined}
                >
                  <Input
                    name="weightMin"
                    placeholder="не важно"
                    inputMode="decimal"
                    value={values.weightMin}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.weightMin && errors.weightMin ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock
                  label="Вес до, т"
                  error={touched.weightMax ? errors.weightMax : undefined}
                >
                  <Input
                    name="weightMax"
                    placeholder="не важно"
                    inputMode="decimal"
                    value={values.weightMax}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.weightMax && errors.weightMax ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock
                  label="Объём от, м³"
                  error={touched.volumeMin ? errors.volumeMin : undefined}
                >
                  <Input
                    name="volumeMin"
                    placeholder="не важно"
                    inputMode="decimal"
                    value={values.volumeMin}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.volumeMin && errors.volumeMin ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock
                  label="Объём до, м³"
                  error={touched.volumeMax ? errors.volumeMax : undefined}
                >
                  <Input
                    name="volumeMax"
                    placeholder="не важно"
                    inputMode="decimal"
                    value={values.volumeMax}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.volumeMax && errors.volumeMax ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
                <FieldBlock
                  label="Цена от, ₽"
                  error={touched.priceMin ? errors.priceMin : undefined}
                >
                  <Input
                    name="priceMin"
                    placeholder="не важно"
                    inputMode="numeric"
                    value={values.priceMin}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    status={touched.priceMin && errors.priceMin ? "error" : undefined}
                    allowClear
                  />
                </FieldBlock>
              </Grid>
              {formError ? <ErrorText>{formError}</ErrorText> : null}
              <Actions>
                <Button onClick={() => setOpen(false)}>Отмена</Button>
                <Button type="primary" htmlType="submit" loading={mutation.isPending}>
                  Включить уведомление
                </Button>
              </Actions>
            </form>
          )}
        </Formik>
      </Modal>
    </Wrap>
  );
}
