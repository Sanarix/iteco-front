import { apiClient } from "@/shared/api/axios";
import type { OrderFilters, OrdersPageResponse } from "@/shared/types/order";

export type FetchOrdersParams = {
  page: number;
  limit: number;
  filters: OrderFilters;
};

export async function fetchOrdersPage(
  params: FetchOrdersParams,
): Promise<OrdersPageResponse> {
  const { data } = await apiClient.get<OrdersPageResponse>("/orders", {
    params: {
      page: params.page,
      limit: params.limit,
      search: params.filters.search || undefined,
      from: params.filters.from || undefined,
      to: params.filters.to || undefined,
      loadingDate: params.filters.loadingDate || undefined,
      distanceMax: params.filters.distanceMax || undefined,
    },
  });
  return data;
}
