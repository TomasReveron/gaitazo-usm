import { PineCorner } from './Icons';

export function EditorialCard({
  children,
  withPineCorners = false,
  hoverable = true,
  className = '',
}) {
  return (
    <div
      className={`editorial-card ${hoverable ? 'editorial-card--hover' : ''} ${className}`.trim()}
    >
      {withPineCorners && (
        <>
          <PineCorner className="editorial-card__corner editorial-card__corner--tl" />
          <PineCorner className="editorial-card__corner editorial-card__corner--tr" />
          <PineCorner className="editorial-card__corner editorial-card__corner--bl" />
          <PineCorner className="editorial-card__corner editorial-card__corner--br" />
        </>
      )}
      {children}
    </div>
  );
}
