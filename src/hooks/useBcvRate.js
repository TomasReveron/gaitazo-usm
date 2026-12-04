import { useEffect, useState } from 'react';
import { PAYMENT_INFO } from '../data/eventData';
import { formatBcvDate, formatBs, getBcvRate, roundBs } from '../services/bcvService';

/**
 * Loads the official BCV USD rate and derives the anchored Bs. total for priceUsd.
 * @param {number} [priceUsd]
 */
export function useBcvRate(priceUsd = PAYMENT_INFO.priceUsd) {
  const [state, setState] = useState({
    rate: null,
    updatedAt: '',
    loading: true,
    error: false,
  });

  useEffect(() => {
    let cancelled = false;

    getBcvRate()
      .then((data) => {
        if (cancelled) return;
        setState({
          rate: data.rate,
          updatedAt: data.updatedAt,
          loading: false,
          error: false,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setState({
          rate: null,
          updatedAt: '',
          loading: false,
          error: true,
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const amountBs = state.rate !== null ? roundBs(priceUsd * state.rate) : null;

  return {
    rate: state.rate,
    updatedAt: state.updatedAt,
    amountBs,
    amountBsFormatted: amountBs !== null ? formatBs(amountBs) : '',
    rateFormatted: state.rate !== null ? formatBs(state.rate) : '',
    updatedAtFormatted: formatBcvDate(state.updatedAt),
    loading: state.loading,
    error: state.error,
  };
}
