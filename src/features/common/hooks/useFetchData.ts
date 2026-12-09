import { useCallback, useEffect, useState } from "react";

export function useFetchData<T>(fetchFunction: () => Promise<T[]>) {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    const refetch = useCallback(() => {
        setRetryCount((count) => count + 1);
    }, []);

    useEffect(() => {
        let ignoreResult = false;

        async function loadData() {
            setLoading(true);
            setError(null);

            try {
                const results = await fetchFunction();

                if (!ignoreResult) {
                    setData(results);
                }
            } catch {
                if (!ignoreResult) {
                    setError("Failed to load data");
                }
            } finally {
                if (!ignoreResult) {
                    setLoading(false);
                }
            }
        }

        void loadData();

        return () => {
            ignoreResult = true;
        };
    }, [fetchFunction, retryCount]);

    return { data, loading, error, refetch };
}