export function SectionHeader({
  title,
  description,
  align = 'left',
  tone = 'crimson',
  id,
}) {
  return (
    <div className={`section-header section-header--${align} section-header--${tone}`}>
      <h2 id={id} className="section-header__title">
        {title}
      </h2>
      <div className="section-header__rule" aria-hidden="true" />
      {description && <p className="section-header__desc">{description}</p>}
    </div>
  );
}
