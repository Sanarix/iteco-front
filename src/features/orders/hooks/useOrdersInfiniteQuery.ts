import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchOrdersPage } from "@/features/orders/api/fetchOrdersPage";
import type { OrderFilters } from "@/shared/types/order";

const PAGE_SIZE = 40;

export function ordersQueryKey(filters: OrderFilters) {
  return ["orders", filters] as const;
}

export function useOrdersInfiniteQuery(filters: OrderFilters) {
  return useInfiniteQuery({
    queryKey: ordersQueryKey(filters),
    queryFn: ({ pageParam }) =>
      fetchOrdersPage({
        page: pageParam,
        limit: PAGE_SIZE,
        filters,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextPage ?? undefined) : undefined,
  });
}
