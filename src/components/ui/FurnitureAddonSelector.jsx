import { PAYMENT_INFO } from '../../data/eventData';

const MAX_ADDON_QTY = 5;

const ITEMS = [
  {
    key: 'tables',
    label: 'Mesas adicionales',
    priceUsd: PAYMENT_INFO.extraTableUsd,
    unitLabel: 'mesa',
  },
  {
    key: 'chairs',
    label: 'Sillas adicionales',
    priceUsd: PAYMENT_INFO.extraChairUsd,
    unitLabel: 'silla',
  },
];

export function FurnitureAddonSelector({
  tables,
  chairs,
  onTablesChange,
  onChairsChange,
  title = 'Mobiliario adicional (opcional)',
  subtitle = 'Puedes solicitarlo ahora o agregarlo al momento de realizar el pago.',
}) {
  const counts = { tables, chairs };
  const handlers = { tables: onTablesChange, chairs: onChairsChange };

  return (
    <div className="addon-selector">
      <div className="addon-selector__header">
        <span className="addon-selector__title">{title}</span>
        {subtitle && <p className="addon-selector__sub">{subtitle}</p>}
      </div>

      <div className="addon-selector__list">
        {ITEMS.map((item) => {
          const count = counts[item.key];
          const setCount = handlers[item.key];

          return (
            <div key={item.key} className="addon-row">
              <div className="addon-row__info">
                <strong>{item.label}</strong>
                <span>
                  +${item.priceUsd} USD c/u · tasa {PAYMENT_INFO.rateSource}
                </span>
              </div>

              <div className="addon-stepper" role="group" aria-label={item.label}>
                <button
                  type="button"
                  className="addon-stepper__btn"
                  aria-label={`Quitar ${item.unitLabel}`}
                  disabled={count <= 0}
                  onClick={() => setCount(Math.max(0, count - 1))}
                >
                  −
                </button>
                <span className="addon-stepper__val" aria-live="polite">
                  {count}
                </span>
                <button
                  type="button"
                  className="addon-stepper__btn"
                  aria-label={`Agregar ${item.unitLabel}`}
                  disabled={count >= MAX_ADDON_QTY}
                  onClick={() => setCount(Math.min(MAX_ADDON_QTY, count + 1))}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
