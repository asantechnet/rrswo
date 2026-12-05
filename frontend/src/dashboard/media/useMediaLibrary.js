import { useCallback, useEffect, useRef, useState } from "react";
import { getMedia, uploadMedia } from "./mediaApi";

function appendUnique(existing, next) {
  const ids = new Set(existing.map((item) => item.id));
  return [...existing, ...next.filter((item) => !ids.has(item.id))];
}

export default function useMediaLibrary({ enabled = true, perPage = 24 } = {}) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(enabled ? "loading" : "idle");
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!enabled) return;

    const request = ++requestId.current;
    setStatus("loading");
    setLoadMoreError(false);

    try {
      const response = await getMedia({ page: 1, perPage, search });
      if (request !== requestId.current) return;
      setItems(response.items);
      setMeta(response.meta);
      setPage(1);
      setStatus("ready");
    } catch {
      if (request === requestId.current) setStatus("error");
    }
  }, [enabled, perPage, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);

    return () => window.clearTimeout(timer);
  }, [load]);

  const updateSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  const loadMore = useCallback(async () => {
    if (!enabled || isLoadingMore || !meta || page >= meta.last_page) return;

    const nextPage = page + 1;
    const request = ++requestId.current;
    setIsLoadingMore(true);
    setLoadMoreError(false);

    try {
      const response = await getMedia({ page: nextPage, perPage, search });
      if (request !== requestId.current) return;
      setItems((current) => appendUnique(current, response.items));
      setMeta(response.meta);
      setPage(nextPage);
    } catch {
      if (request === requestId.current) setLoadMoreError(true);
    } finally {
      if (request === requestId.current) setIsLoadingMore(false);
    }
  }, [enabled, isLoadingMore, meta, page, perPage, search]);

  const upload = useCallback(async (file) => {
    setIsUploading(true);
    try {
      const item = await uploadMedia(file);
      const request = ++requestId.current;
      const response = await getMedia({ page: 1, perPage, search: "" });
      if (request === requestId.current) {
        setItems(response.items);
        setMeta(response.meta);
        setPage(1);
        setSearch("");
        setStatus("ready");
        setLoadMoreError(false);
      }
      return item;
    } finally {
      setIsUploading(false);
    }
  }, [perPage]);

  return {
    hasMore: Boolean(meta && page < meta.last_page),
    isLoadingMore,
    isUploading,
    items,
    load,
    loadMore,
    loadMoreError,
    meta,
    search,
    status,
    updateSearch,
    upload,
  };
}
