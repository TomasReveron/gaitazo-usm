import { useEffect, useRef, useState } from 'react';
import { EVENT_INFO, USEMISTAS_CONTACTS } from '../../data/eventData';
import { submitRegistration } from '../../services/registrationsService';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { FestiveDivider, Icon, OrnamentIcon, PineBranchDecor } from '../ui/Icons';

const CATEGORY_OPTIONS = [
  { value: 'comida', label: 'Comida' },
  { value: 'bebidas', label: 'Bebidas' },
  { value: 'ropa', label: 'Ropa y accesorios' },
  { value: 'artesania', label: 'Artesanía' },
  { value: 'regalos', label: 'Regalos' },
  { value: 'otro', label: 'Otro' },
];

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  cedula: '',
  whatsapp: '',
  brandName: '',
  category: '',
  products: '',
  tableWidthCm: '',
  tableDepthCm: '',
  equipment: '',
  needsElectricity: false,
  electricityDetails: '',
  foodPrepMode: '',
};

function CategoryDropdown({ id, value, onChange, hasError }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selected = CATEGORY_OPTIONS.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`custom-select ${open ? 'custom-select--open' : ''}`}>
      <button
        id={id}
        type="button"
        className={`custom-select__trigger ${!selected ? 'custom-select__trigger--placeholder' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={hasError}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>{selected ? selected.label : 'Selecciona una categoría'}</span>
        <Icon name="chevron-down" className="custom-select__chevron" />
      </button>

      {open && (
        <ul className="custom-select__menu" role="listbox" aria-labelledby={id}>
          {CATEGORY_OPTIONS.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  className={`custom-select__option ${isSelected ? 'custom-select__option--active' : ''}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span>{opt.label}</span>
                  {isSelected && <span className="custom-select__check" aria-hidden="true">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function validateForm(values) {
  const errors = {};

  if (!values.firstName.trim()) {
    errors.firstName = 'Ingresa tu nombre.';
  } else if (values.firstName.trim().length > 80) {
    errors.firstName = 'Máximo 80 caracteres.';
  }

  if (!values.lastName.trim()) {
    errors.lastName = 'Ingresa tu apellido.';
  } else if (values.lastName.trim().length > 80) {
    errors.lastName = 'Máximo 80 caracteres.';
  }

  const cleanCedula = values.cedula.trim();
  if (cleanCedula.length < 4 || cleanCedula.length > 25) {
    errors.cedula = 'Ingresa una cédula válida (ej. V-28.101.014).';
  }

  const cleanWhatsapp = values.whatsapp.trim();
  if (cleanWhatsapp.length < 7 || cleanWhatsapp.length > 30) {
    errors.whatsapp = 'Ingresa un número de WhatsApp válido (ej. +58 412-1234567).';
  }

  if (!values.brandName.trim()) {
    errors.brandName = 'Ingresa el nombre de tu emprendimiento.';
  } else if (values.brandName.trim().length > 120) {
    errors.brandName = 'Máximo 120 caracteres.';
  }

  if (!values.category) {
    errors.category = 'Selecciona una categoría.';
  }

  if (!values.products.trim()) {
    errors.products = 'Describe brevemente los productos que vas a vender.';
  } else if (values.products.trim().length > 1000) {
    errors.products = 'Máximo 1000 caracteres.';
  }

  const width = Number(values.tableWidthCm);
  if (!values.tableWidthCm || Number.isNaN(width) || width <= 0 || width > 500) {
    errors.tableWidthCm = 'Ingresa un ancho válido en cm (1 a 500).';
  }

  const depth = Number(values.tableDepthCm);
  if (!values.tableDepthCm || Number.isNaN(depth) || depth <= 0 || depth > 500) {
    errors.tableDepthCm = 'Ingresa un fondo válido en cm (1 a 500).';
  }

  if (!values.equipment.trim()) {
    errors.equipment = 'Indica qué equipos o mobiliario llevarás (o escribe "Ninguno").';
  } else if (values.equipment.trim().length > 500) {
    errors.equipment = 'Máximo 500 caracteres.';
  }

  if (values.needsElectricity && !values.electricityDetails.trim()) {
    errors.electricityDetails = 'Indica qué equipo vas a conectar.';
  } else if (values.electricityDetails.trim().length > 500) {
    errors.electricityDetails = 'Máximo 500 caracteres.';
  }

  if (values.category === 'comida' && !values.foodPrepMode) {
    errors.foodPrepMode = 'Indica si llevarás la comida lista o la prepararás en el lugar.';
  }

  return errors;
}

export function RegistrationPage({ onNavigateHome }) {
  const [values, setValues] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => {
      const updated = { ...prev, [field]: nextValue };
      if (field === 'category' && nextValue !== 'comida') {
        updated.foodPrepMode = '';
      }
      if (field === 'needsElectricity' && !nextValue) {
        updated.electricityDetails = '';
      }
      return updated;
    });

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorField = Object.keys(validationErrors)[0];
      const target = document.getElementById(`reg-${firstErrorField}`);
      if (target) target.focus();
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitRegistration(values);
      setSubmittedRecord(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Error al guardar el registro:', error);
      setSubmitError(
        'No pudimos guardar tu registro en este momento. Verifica tu conexión e inténtalo nuevamente o escríbenos por WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setValues(INITIAL_FORM);
    setErrors({});
    setSubmitError('');
    setSubmittedRecord(null);
  };

  return (
    <div className="reg-page">
      <section className="reg-hero">
        <PineBranchDecor className="reg-hero__pine reg-hero__pine--left" />
        <PineBranchDecor className="reg-hero__pine reg-hero__pine--right" />

        <div className="container reg-hero__inner">
          <button
            type="button"
            className="reg-back-link"
            onClick={() => onNavigateHome('#inicio')}
          >
            ← Volver al inicio
          </button>

          <Badge tone="gold-outline" className="reg-hero__badge">
            <Icon name="sparkles" className="reg-hero__badge-icon" />
            <span>{EVENT_INFO.title} · Paso 1: Pre-registro</span>
          </Badge>

          <h1 className="reg-hero__title">Registra tu emprendimiento</h1>
          <p className="reg-hero__desc">
            Completa los datos de tu marca para evaluar las medidas de tu puesto bajo el toldo compartido de 3 × 3 metros y confirmar disponibilidad.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          {submittedRecord ? (
            <div className="reg-success-wrap">
              <EditorialCard withPineCorners hoverable={false} className="reg-success-card">
                <OrnamentIcon className="reg-success-card__ornament" />
                <span className="reg-success-card__eyebrow">Paso 1 completado</span>
                <h2 className="reg-success-card__title">¡Tu postulación fue enviada!</h2>

                <p className="reg-success-card__message">
                  ¡Recibimos tu registro para el Bazar Navideño USM! Te escribiremos por WhatsApp para confirmar el espacio que necesita tu emprendimiento y enviarte los pasos para reservar.
                </p>

                <div className="reg-success-summary">
                  <div>
                    <span>Emprendimiento</span>
                    <strong>{submittedRecord.brandName}</strong>
                  </div>
                  <div>
                    <span>Responsable</span>
                    <strong>
                      {submittedRecord.firstName} {submittedRecord.lastName}
                    </strong>
                  </div>
                  <div>
                    <span>Medidas de mesa</span>
                    <strong>
                      {submittedRecord.tableWidthCm} × {submittedRecord.tableDepthCm} cm
                    </strong>
                  </div>
                  <div>
                    <span>Código de registro</span>
                    <code>{submittedRecord.id}</code>
                  </div>
                </div>

                <FestiveDivider />

                <p className="reg-success-card__wa-note">
                  ¿Necesitas consultar algún detalle desde ya? Escríbenos por WhatsApp a <strong>+Usemistas</strong>:
                </p>
                <div className="reg-success-wa-list">
                  {USEMISTAS_CONTACTS.map((contact) => (
                    <a
                      key={contact.id}
                      href={contact.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="modal-finance__chip"
                    >
                      <Icon name="whatsapp" className="modal-finance__icon" />
                      <span>
                        {contact.name} ({contact.displayPhone})
                      </span>
                    </a>
                  ))}
                </div>

                <div className="reg-success-actions">
                  <Button variant="crimson" size="md" onClick={() => onNavigateHome('#inicio')}>
                    Volver a la página principal
                  </Button>
                  <Button variant="outline-dark" size="md" onClick={handleResetForm}>
                    Registrar otro emprendimiento
                  </Button>
                </div>
              </EditorialCard>
            </div>
          ) : (
            <div className="reg-layout">
              <form className="reg-form-card" onSubmit={handleSubmit} noValidate>
                <div className="reg-fieldset">
                  <h2 className="reg-fieldset__title">1. Datos del responsable</h2>
                  <p className="reg-fieldset__sub">
                    Todos los campos marcados con <span className="req">*</span> son obligatorios.
                  </p>

                  <div className="reg-grid-2">
                    <div className="form-field">
                      <label htmlFor="reg-firstName">
                        Nombre <span className="req">*</span>
                      </label>
                      <input
                        id="reg-firstName"
                        name="firstName"
                        type="text"
                        required
                        autoComplete="given-name"
                        placeholder="Ej. María"
                        value={values.firstName}
                        onChange={(e) => handleFieldChange('firstName', e.target.value)}
                        aria-invalid={Boolean(errors.firstName)}
                      />
                      {errors.firstName && <span className="field-error">{errors.firstName}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="reg-lastName">
                        Apellido <span className="req">*</span>
                      </label>
                      <input
                        id="reg-lastName"
                        name="lastName"
                        type="text"
                        required
                        autoComplete="family-name"
                        placeholder="Ej. González"
                        value={values.lastName}
                        onChange={(e) => handleFieldChange('lastName', e.target.value)}
                        aria-invalid={Boolean(errors.lastName)}
                      />
                      {errors.lastName && <span className="field-error">{errors.lastName}</span>}
                    </div>
                  </div>

                  <div className="reg-grid-2">
                    <div className="form-field">
                      <label htmlFor="reg-cedula">
                        Cédula <span className="req">*</span>
                      </label>
                      <input
                        id="reg-cedula"
                        name="cedula"
                        type="text"
                        required
                        placeholder="Ej. V-28.101.014"
                        value={values.cedula}
                        onChange={(e) => handleFieldChange('cedula', e.target.value)}
                        aria-invalid={Boolean(errors.cedula)}
                      />
                      {errors.cedula && <span className="field-error">{errors.cedula}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="reg-whatsapp">
                        Número de WhatsApp <span className="req">*</span>
                      </label>
                      <input
                        id="reg-whatsapp"
                        name="whatsapp"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="Ej. +58 412-1234567"
                        value={values.whatsapp}
                        onChange={(e) => handleFieldChange('whatsapp', e.target.value)}
                        aria-invalid={Boolean(errors.whatsapp)}
                      />
                      {errors.whatsapp && <span className="field-error">{errors.whatsapp}</span>}
                    </div>
                  </div>
                </div>

                <div className="reg-fieldset">
                  <h2 className="reg-fieldset__title">2. Sobre tu emprendimiento</h2>

                  <div className="reg-grid-2">
                    <div className="form-field">
                      <label htmlFor="reg-brandName">
                        Nombre del emprendimiento <span className="req">*</span>
                      </label>
                      <input
                        id="reg-brandName"
                        name="brandName"
                        type="text"
                        required
                        placeholder="Ej. Dulces Navideños CCS"
                        value={values.brandName}
                        onChange={(e) => handleFieldChange('brandName', e.target.value)}
                        aria-invalid={Boolean(errors.brandName)}
                      />
                      {errors.brandName && <span className="field-error">{errors.brandName}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="reg-category">
                        Tipo de emprendimiento <span className="req">*</span>
                      </label>
                      <CategoryDropdown
                        id="reg-category"
                        value={values.category}
                        onChange={(val) => handleFieldChange('category', val)}
                        hasError={Boolean(errors.category)}
                      />
                      {errors.category && <span className="field-error">{errors.category}</span>}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="reg-products">
                      ¿Qué productos vas a vender? <span className="req">*</span>
                    </label>
                    <textarea
                      id="reg-products"
                      name="products"
                      required
                      rows={3}
                      placeholder="Cuéntanos qué ofrecerás al público ese día..."
                      value={values.products}
                      onChange={(e) => handleFieldChange('products', e.target.value)}
                      aria-invalid={Boolean(errors.products)}
                    />
                    {errors.products && <span className="field-error">{errors.products}</span>}
                  </div>

                  {values.category === 'comida' && (
                    <div className="form-field form-field--highlight">
                      <span className="form-label-text">
                        Si vendes comida, ¿la llevas lista o la preparas en el lugar?{' '}
                        <span className="req">*</span>
                      </span>
                      <div className="radio-group" id="reg-foodPrepMode">
                        <label className="radio-pill">
                          <input
                            type="radio"
                            name="foodPrepMode"
                            value="lista"
                            checked={values.foodPrepMode === 'lista'}
                            onChange={(e) => handleFieldChange('foodPrepMode', e.target.value)}
                          />
                          <span>La llevaré lista para servir</span>
                        </label>
                        <label className="radio-pill">
                          <input
                            type="radio"
                            name="foodPrepMode"
                            value="en_lugar"
                            checked={values.foodPrepMode === 'en_lugar'}
                            onChange={(e) => handleFieldChange('foodPrepMode', e.target.value)}
                          />
                          <span>La prepararé en el lugar</span>
                        </label>
                      </div>
                      {errors.foodPrepMode && (
                        <span className="field-error">{errors.foodPrepMode}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="reg-fieldset">
                  <h2 className="reg-fieldset__title">3. Espacio, mesa y equipos</h2>
                  <p className="reg-fieldset__sub">
                    Ubicamos hasta tres emprendimientos por toldo (3 × 3 m) según sus dimensiones.
                  </p>

                  <div className="reg-grid-2">
                    <div className="form-field">
                      <label htmlFor="reg-tableWidthCm">
                        Ancho de tu mesa (cm) <span className="req">*</span>
                      </label>
                      <input
                        id="reg-tableWidthCm"
                        name="tableWidthCm"
                        type="number"
                        required
                        min="1"
                        max="500"
                        placeholder="Ej. 120"
                        value={values.tableWidthCm}
                        onChange={(e) => handleFieldChange('tableWidthCm', e.target.value)}
                        aria-invalid={Boolean(errors.tableWidthCm)}
                      />
                      {errors.tableWidthCm && (
                        <span className="field-error">{errors.tableWidthCm}</span>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="reg-tableDepthCm">
                        Fondo de tu mesa (cm) <span className="req">*</span>
                      </label>
                      <input
                        id="reg-tableDepthCm"
                        name="tableDepthCm"
                        type="number"
                        required
                        min="1"
                        max="500"
                        placeholder="Ej. 60"
                        value={values.tableDepthCm}
                        onChange={(e) => handleFieldChange('tableDepthCm', e.target.value)}
                        aria-invalid={Boolean(errors.tableDepthCm)}
                      />
                      {errors.tableDepthCm && (
                        <span className="field-error">{errors.tableDepthCm}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="reg-equipment">
                      ¿Qué equipos o mobiliario llevarás? <span className="req">*</span>
                    </label>
                    <input
                      id="reg-equipment"
                      name="equipment"
                      type="text"
                      required
                      placeholder="Ej. Cava térmica, exhibidor, sillas (o escribe Ninguno)"
                      value={values.equipment}
                      onChange={(e) => handleFieldChange('equipment', e.target.value)}
                      aria-invalid={Boolean(errors.equipment)}
                    />
                    {errors.equipment && <span className="field-error">{errors.equipment}</span>}
                  </div>

                  <div className="form-field">
                    <span className="form-label-text">
                      ¿Necesitas electricidad? <span className="req">*</span>
                    </span>
                    <div className="radio-group">
                      <label className="radio-pill">
                        <input
                          type="radio"
                          name="needsElectricity"
                          checked={!values.needsElectricity}
                          onChange={() => handleFieldChange('needsElectricity', false)}
                        />
                        <span>No necesito electricidad</span>
                      </label>
                      <label className="radio-pill">
                        <input
                          type="radio"
                          name="needsElectricity"
                          checked={values.needsElectricity}
                          onChange={() => handleFieldChange('needsElectricity', true)}
                        />
                        <span>Sí, necesito toma eléctrica</span>
                      </label>
                    </div>
                  </div>

                  {values.needsElectricity && (
                    <div className="form-field form-field--highlight">
                      <label htmlFor="reg-electricityDetails">
                        ¿Qué equipo vas a conectar? <span className="req">*</span>
                      </label>
                      <textarea
                        id="reg-electricityDetails"
                        name="electricityDetails"
                        required
                        rows={2}
                        placeholder="Indica el equipo y consumo aproximado para confirmar disponibilidad..."
                        value={values.electricityDetails}
                        onChange={(e) => handleFieldChange('electricityDetails', e.target.value)}
                        aria-invalid={Boolean(errors.electricityDetails)}
                      />
                      {errors.electricityDetails && (
                        <span className="field-error">{errors.electricityDetails}</span>
                      )}
                    </div>
                  )}
                </div>

                {submitError && (
                  <div className="reg-alert-error" role="alert">
                    {submitError}
                  </div>
                )}

                <div className="reg-form-actions">
                  <Button
                    type="submit"
                    variant="crimson"
                    size="lg"
                    disabled={submitting}
                  >
                    {submitting ? 'Enviando registro...' : 'Registrar mi emprendimiento'}
                  </Button>
                </div>
              </form>

              <aside className="reg-aside">
                <div className="finance-box">
                  <h3 className="finance-box__title">¿Dudas? · +Usemistas</h3>
                  <p className="finance-box__desc">
                    Si tienes alguna pregunta antes de enviar tu formulario, escríbenos directo:
                  </p>
                  <ul className="finance-list">
                    {USEMISTAS_CONTACTS.map((contact) => (
                      <li key={contact.id}>
                        <a
                          href={contact.whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="finance-contact"
                        >
                          <span className="finance-contact__left">
                            <Icon name="whatsapp" className="finance-contact__icon" />
                            <span>
                              <strong>{contact.name}</strong>
                              <small>{contact.role}</small>
                            </span>
                          </span>
                          <span className="finance-contact__phone">{contact.displayPhone}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
