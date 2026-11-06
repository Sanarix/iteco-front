import dayjs from "dayjs";
import "dayjs/locale/ru";
import type { Order } from "@/shared/types/order";

dayjs.locale("ru");

export function formatOrderNumber(orderNumber: string): string {
  return `№${orderNumber}`;
}

export function formatPrice(rub: number): string {
  return `${rub.toLocaleString("ru-RU")} ₽`;
}

export function formatLoadingDate(iso: string): string {
  return dayjs(iso).format("D MMMM YYYY HH:mm");
}

export function formatRouteExtra(order: Order): string {
  const extra =
    order.extraStops > 0 ? ` +${order.extraStops} пункт` : "";
  return `${order.distanceKm} км${extra}`;
}

export function formatWeightVolume(order: Order): string {
  return `${order.weightT} т / ${order.volumeM3} м³`;
}
