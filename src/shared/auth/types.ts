export type UserRole = "carrier" | "shipper";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export const roleLabel: Record<UserRole, string> = {
  carrier: "Перевозчик",
  shipper: "Грузоотправитель",
};
