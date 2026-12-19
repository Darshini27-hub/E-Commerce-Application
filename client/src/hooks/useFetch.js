import { useState, useEffect, useCallback } from "react";
import getError from "../utils/getError";

const useFetch = (apiFunction, params) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const paramsText = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFunction(params);
      setData(result);
    } catch (err) {
      setError(getError(err));
    }
    setLoading(false);
  }, [paramsText]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
};

export default useFetch;
