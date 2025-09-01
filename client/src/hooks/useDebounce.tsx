import { useEffect, useRef, useState } from 'react';

const useDebounce = (value: string | number, delay = 500) => {
  const [debouceValue, setDebouceValue] = useState<string | number>(value);

  const timerRef = useRef<any>();

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setDebouceValue(value);
    }, delay);

    return () => clearTimeout(timerRef.current);
  }, [value, delay]);

  return debouceValue;
};

export default useDebounce;
