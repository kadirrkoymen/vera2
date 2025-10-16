import { useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

// Optimized query hook with caching and performance features
export function useOptimizedQuery<T>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  options?: UseQueryOptions<T>
) {
  const queryClient = useQueryClient();

  // Memoize query options for performance
  const memoizedOptions = useMemo(() => ({
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    ...options
  }), [options]);

  const query = useQuery({
    queryKey,
    queryFn,
    ...memoizedOptions
  });

  // Optimized prefetch function
  const prefetch = useCallback((prefetchKey: string[], prefetchFn: () => Promise<T>) => {
    queryClient.prefetchQuery({
      queryKey: prefetchKey,
      queryFn: prefetchFn,
      staleTime: 5 * 60 * 1000
    });
  }, [queryClient]);

  // Optimized invalidation
  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  // Background refresh
  const backgroundRefresh = useCallback(() => {
    queryClient.refetchQueries({ queryKey });
  }, [queryClient, queryKey]);

  return {
    ...query,
    prefetch,
    invalidate,
    backgroundRefresh
  };
}

// Infinite query for large datasets
export function useInfiniteOptimizedQuery<T>(
  queryKey: string[],
  queryFn: ({ pageParam }: { pageParam: number }) => Promise<{ data: T[]; nextPage?: number }>,
  options?: any
) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const pages = [];
      let pageParam = 0;
      let hasNextPage = true;

      while (hasNextPage && pages.length < 10) { // Limit to prevent infinite loading
        const result = await queryFn({ pageParam });
        pages.push(...result.data);
        
        if (result.nextPage !== undefined) {
          pageParam = result.nextPage;
        } else {
          hasNextPage = false;
        }
      }

      return pages;
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
    ...options
  });
}

// Batch query hook for multiple requests
export function useBatchQuery<T>(
  queries: Array<{
    queryKey: string[];
    queryFn: () => Promise<T>;
    options?: UseQueryOptions<T>;
  }>
) {
  const results = queries.map(({ queryKey, queryFn, options }) =>
    useOptimizedQuery(queryKey, queryFn, options)
  );

  const isLoading = results.some(result => result.isLoading);
  const isError = results.some(result => result.isError);
  const data = results.map(result => result.data);

  return {
    data,
    isLoading,
    isError,
    results
  };
}