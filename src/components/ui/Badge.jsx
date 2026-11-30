export function Badge({ children, tone = 'gold-outline', className = '' }) {
  return <span className={`badge badge--${tone} ${className}`.trim()}>{children}</span>;
}
