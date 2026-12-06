

import { useState, useEffect, useCallback } from 'react';


function useApi(apiFn, deps = []) {
  const [data,      setData]      = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState(null);


  const stableFn = useCallback(apiFn, deps);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await stableFn();
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    run();


    return () => { cancelled = true; };
  }, [stableFn]);

  return { data, isLoading, error };
}

export default useApi;
