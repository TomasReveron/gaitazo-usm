import { useState } from 'react';
import { CANOPY_ZONES } from '../../data/eventData';
import { Icon } from '../ui/Icons';

export function CanopyDiagram() {
  const [activeZoneId, setActiveZoneId] = useState(CANOPY_ZONES[0].id);
  const activeZone =
    CANOPY_ZONES.find((zone) => zone.id === activeZoneId) || CANOPY_ZONES[0];

  return (
    <div className="canopy-card">
      <div className="canopy-card__header">
        <h3 className="canopy-card__title">Toldo Compartido 3 × 3 m</h3>
        <span className="canopy-card__tag">Hasta 3 emprendimientos</span>
      </div>

      <div className="canopy-blueprint" aria-label="Distribución de toldo compartido 3 por 3 metros">
        <span className="canopy-blueprint__dim-top">3 m de ancho</span>
        <div className="canopy-blueprint__body">
          <span className="canopy-blueprint__dim-left">3 m de fondo</span>
          <div className="canopy-blueprint__grid" role="tablist" aria-label="Zonas del toldo">
            {CANOPY_ZONES.map((zone) => {
              const isSelected = zone.id === activeZone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`canopy-zone ${isSelected ? 'canopy-zone--active' : ''}`}
                  onClick={() => setActiveZoneId(zone.id)}
                  onMouseEnter={() => setActiveZoneId(zone.id)}
                >
                  <span className="canopy-zone__name">{zone.label}</span>
                  <span className="canopy-zone__sub">Puesto asignado</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="canopy-card__note" role="status">
        <strong>{activeZone.label}:</strong> {activeZone.note}
      </p>

      <div className="canopy-card__badges">
        <div className="canopy-req">
          <Icon name="bolt" className="canopy-req__icon" />
          <div>
            <strong>Electricidad</strong>
            <span>Indica qué equipo conectarás</span>
          </div>
        </div>
        <div className="canopy-req">
          <Icon name="utensils" className="canopy-req__icon" />
          <div>
            <strong>Gastronomía</strong>
            <span>Comida lista o preparada en el lugar</span>
          </div>
        </div>
      </div>
    </div>
  );
}
