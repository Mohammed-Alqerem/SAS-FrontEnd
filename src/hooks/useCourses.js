
import { useState, useEffect, useCallback } from 'react';
import { getCourses } from '../api/courses.service';

const INITIAL_FILTERS = {
  search:   '',
  level:    '',
  type:     '',
  category: '',
};

export function useCourses() {
  const [courses,  setCourses]  = useState([]);
  const [total,    setTotal]    = useState(0);
  const [filters,  setFilters]  = useState(INITIAL_FILTERS);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = {};
    if (filters.search)   params.search   = filters.search;
    if (filters.level)    params.level    = filters.level;
    if (filters.type)     params.type     = filters.type;
    if (filters.category) params.category = filters.category;

    getCourses(params)
      .then((data) => {
        if (cancelled) return;
        setCourses(data.items ?? []);
        setTotal(data.total   ?? 0);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.response?.data?.message ?? 'Failed to load courses.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [filters]);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  return { courses, total, filters, loading, error, setFilter, clearFilters };
}
