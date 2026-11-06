"use client";

import { Button, Input, Segmented } from "antd";
import { Formik } from "formik";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styled from "styled-components";
import * as Yup from "yup";
import {
  loginUser,
  readApiError,
  registerUser,
} from "@/features/auth/api/authApi";
import { useAuthSession, useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import type { UserRole } from "@/shared/auth/types";

type Mode = "login" | "register";

type FormValues = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

function makeSchema(mode: Mode) {
  return Yup.object({
    name:
      mode === "register"
        ? Yup.string()
            .trim()
            .min(2, "Укажите имя")
            .max(80, "Слишком длинное имя")
            .required("Укажите имя")
        : Yup.string(),
    email: Yup.string().trim().email("Укажите почту").required("Укажите почту"),
    password: Yup.string()
      .min(8, "Минимум 8 символов")
      .max(72, "Максимум 72 символа")
      .required("Укажите пароль"),
    role: Yup.mixed<UserRole>().oneOf(["carrier", "shipper"]).required(),
  });
}

const Screen = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
`;

const Card = styled.section`
  width: 100%;
  max-width: 420px;
  padding: 28px 24px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 700;
`;

const Hint = styled.p`
  margin: 0 0 20px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ErrorText = styled.div`
  color: #b42318;
  font-size: 13px;
`;

const SwitchLine = styled.p`
  margin: 16px 0 0;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};

  a {
    color: ${({ theme }) => theme.colors.accentBlue};
  }
`;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const { saveSession } = useAuthSession();
  const [formError, setFormError] = useState<string | null>(null);
  const isRegister = mode === "register";

  useEffect(() => {
    if (currentUser) {
      router.replace("/orders");
    }
  }, [currentUser, router]);

  return (
    <Screen>
      <Card>
        <Title>{isRegister ? "Регистрация" : "Вход"}</Title>
        <Hint>
          {isRegister
            ? "Перевозчик ищет заказы, грузоотправитель будет публиковать свои."
            : "Войдите, чтобы открыть кабинет."}
        </Hint>
        <Formik<FormValues>
          initialValues={{
            name: "",
            email: "",
            password: "",
            role: "carrier",
          }}
          validationSchema={makeSchema(mode)}
          onSubmit={async (values, helpers) => {
            setFormError(null);
            try {
              const session = isRegister
                ? await registerUser({
                    name: values.name.trim(),
                    email: values.email.trim(),
                    password: values.password,
                    role: values.role,
                  })
                : await loginUser({
                    email: values.email.trim(),
                    password: values.password,
                  });
              saveSession(session.token, session.user);
            } catch (error) {
              setFormError(
                readApiError(
                  error,
                  isRegister ? "Не удалось зарегистрироваться" : "Не удалось войти",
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
            <form onSubmit={handleSubmit}>
              <Fields>
                {isRegister ? (
                  <Field>
                    Имя
                    <Input
                      name="name"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="name"
                      status={touched.name && errors.name ? "error" : undefined}
                    />
                    {touched.name && errors.name ? (
                      <ErrorText>{errors.name}</ErrorText>
                    ) : null}
                  </Field>
                ) : null}
                <Field>
                  Почта
                  <Input
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="email"
                    status={touched.email && errors.email ? "error" : undefined}
                  />
                  {touched.email && errors.email ? (
                    <ErrorText>{errors.email}</ErrorText>
                  ) : null}
                </Field>
                <Field>
                  Пароль
                  <Input.Password
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    status={touched.password && errors.password ? "error" : undefined}
                  />
                  {touched.password && errors.password ? (
                    <ErrorText>{errors.password}</ErrorText>
                  ) : null}
                </Field>
                {isRegister ? (
                  <Field>
                    Роль
                    <Segmented<UserRole>
                      block
                      value={values.role}
                      onChange={(value) => setFieldValue("role", value)}
                      options={[
                        { label: "Перевозчик", value: "carrier" },
                        { label: "Грузоотправитель", value: "shipper" },
                      ]}
                    />
                  </Field>
                ) : null}
                {formError ? <ErrorText>{formError}</ErrorText> : null}
                <Button type="primary" htmlType="submit" loading={isSubmitting}>
                  {isRegister ? "Создать аккаунт" : "Войти"}
                </Button>
              </Fields>
            </form>
          )}
        </Formik>
        <SwitchLine>
          {isRegister ? (
            <>
              Уже есть аккаунт? <Link href="/login">Войти</Link>
            </>
          ) : (
            <>
              Нет аккаунта? <Link href="/register">Зарегистрироваться</Link>
            </>
          )}
        </SwitchLine>
      </Card>
    </Screen>
  );
}
