import dayjs from "dayjs";
import "dayjs/locale/ru";
import type { ShipmentWatch } from "./types";

dayjs.locale("ru");

function formatNum(value: number): string {
  return value.toLocaleString("ru-RU");
}

function rangeLabel(
  min: number | null,
  max: number | null,
  title: string,
  unit: string,
): string | null {
  if (min == null && max == null) {
    return null;
  }
  if (min != null && max != null) {
    return `${title} ${formatNum(min)}–${formatNum(max)} ${unit}`;
  }
  if (min != null) {
    return `${title} от ${formatNum(min)} ${unit}`;
  }
  if (max != null) {
    return `${title} до ${formatNum(max)} ${unit}`;
  }
  return null;
}

export function describeWatch(watch: ShipmentWatch): string {
  const parts = [
    watch.from ? `откуда ${watch.from}` : "откуда любое",
    watch.to ? `куда ${watch.to}` : "куда любое",
  ];
  if (watch.cargoType) {
    parts.push(`груз ${watch.cargoType}`);
  }
  if (watch.bodyType) {
    parts.push(`кузов ${watch.bodyType}`);
  }
  if (watch.loadingDate) {
    parts.push(`погрузка ${dayjs(watch.loadingDate).format("D MMMM YYYY")}`);
  }
  if (watch.distanceMax != null) {
    parts.push(`дистанция до ${formatNum(watch.distanceMax)} км`);
  }
  const weight = rangeLabel(watch.weightMin, watch.weightMax, "вес", "т");
  if (weight) {
    parts.push(weight);
  }
  const volume = rangeLabel(watch.volumeMin, watch.volumeMax, "объём", "м³");
  if (volume) {
    parts.push(volume);
  }
  if (watch.priceMin != null) {
    parts.push(`цена от ${formatNum(watch.priceMin)} ₽`);
  }
  return parts.join(" · ");
}
