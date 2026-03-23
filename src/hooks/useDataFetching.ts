import { useState, useEffect, useCallback } from 'react';

type FetchFunction<T> = () => Promise<{ data: T | null; error: Error | null }>;

export function useDataFetching<T>(
  fetchFn: FetchFunction<T>,
  defaultData: T,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T>(defaultData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data: fetchedData, error } = await fetchFn();
        
        if (!isMounted) return;
        
        if (error) {
          console.error('Error fetching data:', error);
          setError(error.message);
          return;
        }
        
        if (fetchedData) {
          setData(fetchedData);
        }
        setError(null);
      } catch (err) {
        if (!isMounted) return;
        console.error('Exception in data fetching:', err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchData();
    
    // Set up an interval to refresh the data
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    }, 30000); // Refresh every 30 seconds when tab is visible
    
    // Add visibility change listener
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      isMounted = false;
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchFn, ...dependencies, refreshKey]);

  return { data, loading, error, refresh };
}