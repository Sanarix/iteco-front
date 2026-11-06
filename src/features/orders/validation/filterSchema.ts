import * as Yup from "yup";

export const filterSchema = Yup.object({
  search: Yup.string().max(120, "Слишком длинный запрос"),
  from: Yup.string().max(120),
  to: Yup.string().max(120),
  loadingDate: Yup.string(),
  distanceMax: Yup.string().test(
    "distance",
    "Укажите число километров",
    (value) => !value || !Number.isNaN(Number(value)),
  ),
});

export type FilterFormValues = Yup.InferType<typeof filterSchema>;
