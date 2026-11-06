import { useCallback, useEffect, useRef } from "react";

/**
 * Virtuoso `endReached` can fire several times before React Query flips
 * `isFetchingNextPage`, which causes duplicate fetches and scroll jitter.
 */
export function useEndReachedLoadMore(
  hasNextPage: boolean,
  isFetchingNextPage: boolean,
  fetchNextPage: () => void,
) {
  const loadLockRef = useRef(false);

  useEffect(() => {
    if (!isFetchingNextPage) {
      loadLockRef.current = false;
    }
  }, [isFetchingNextPage]);

  return useCallback(() => {
    if (!hasNextPage || isFetchingNextPage || loadLockRef.current) {
      return;
    }
    loadLockRef.current = true;
    fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
}
