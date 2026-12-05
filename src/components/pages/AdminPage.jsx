import { useCallback, useEffect, useMemo, useState } from 'react';
import { CANOPY_MODES, getCanopyModeInfo, PAYMENT_INFO } from '../../data/eventData';
import {
  fetchAdminDashboardData,
  loginAdmin,
  logoutAdmin,
  subscribeAdminAuth,
  updateRegistrationLogistics,
  updateRegistrationStatus,
} from '../../services/adminService';
import { formatBs } from '../../services/bcvService';
import { MAX_BOOTH_SPOTS } from '../../services/registrationsService';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { Icon, PineBranchDecor } from '../ui/Icons';

const STATUS_LABELS = {
  recibida: 'Recibida',
  en_revision: 'En revisión',
  espacio_confirmado: 'Espacio aprobado (Paso 2)',
  pendiente_pago: 'Pendiente de pago',
  pago_en_revision: 'Pago por verificar',
  pago_verificado: 'Pago verificado',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
};

const CATEGORY_LABELS = {
  comida: 'Comida',
  bebidas: 'Bebidas',
  ropa: 'Ropa y accesorios',
  artesania: 'Artesanía',
  regalos: 'Regalos',
  otro: 'Otro',
};

const FILTER_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Por aprobar' },
  { id: 'awaiting_payment', label: 'Esperando pago' },
  { id: 'verify_payment', label: 'Verificar pago' },
  { id: 'verified', label: 'Verificados' },
];

function formatTimestamp(ts) {
  if (!ts) return 'Fecha reciente';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Fecha reciente';
  return date.toLocaleString('es-VE', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function formatFurnitureSummary(tables, chairs) {
  const parts = [];
  if (tables > 0) parts.push(`${tables} mesa${tables > 1 ? 's' : ''}`);
  if (chairs > 0) parts.push(`${chairs} silla${chairs > 1 ? 's' : ''}`);
  return parts.length > 0 ? parts.join(' y ') : 'Ninguno';
}

function getEffectiveStatus(reg, pass, payment) {
  if (reg.status === 'pago_verificado') return 'pago_verificado';
  if (
    pass?.status === 'pago_en_revision' ||
    (payment && payment.status === 'pendiente' && reg.status === 'espacio_confirmado')
  ) {
    return 'pago_en_revision';
  }
  return reg.status;
}

function RegistrationAdminCard({
  reg,
  pass,
  payment,
  effectiveStatus,
  onActionDone,
  onPreviewReceipt,
}) {
  const [canopy, setCanopy] = useState(reg.assignedCanopy || 'Toldo 1');
  const [spot, setSpot] = useState(
    reg.assignedSpot || (reg.canopyMode === 'completo' ? 'Toldo completo' : 'Espacio 1')
  );
  const [note, setNote] = useState(reg.adminNote || '');
  const [selectedCanopyMode, setSelectedCanopyMode] = useState(
    reg.canopyMode === 'completo' ? 'completo' : 'compartido'
  );
  const [assignedTables, setAssignedTables] = useState(Number(reg.requestedTables) || 0);
  const [assignedChairs, setAssignedChairs] = useState(Number(reg.requestedChairs) || 0);
  const [furnitureSaved, setFurnitureSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  const passUrl = `${window.location.origin}/puesto?t=${reg.passToken}`;
  const cleanWa = reg.whatsapp.replace(/[^\d]/g, '');
  const waNumber = cleanWa.startsWith('58') ? cleanWa : `58${cleanWa.replace(/^0/, '')}`;
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `¡Hola ${reg.firstName}! Te escribimos del equipo +Usemistas por el Bazar Navideño USM. El espacio para "${reg.brandName}" fue aprobado. Aquí tienes tu enlace privado para completar el Pago Móvil y luego ver la mesa asignada: ${passUrl}`
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(passUrl);
      setCopiedPass(true);
      window.setTimeout(() => setCopiedPass(false), 1800);
    } catch {
      // ignore
    }
  };

  const reqTables = Number(reg.requestedTables) || 0;
  const reqChairs = Number(reg.requestedChairs) || 0;
  const paidTables = Number(payment?.extraTables) || 0;
  const paidChairs = Number(payment?.extraChairs) || 0;
  const hasRequestedFurniture = reqTables > 0 || reqChairs > 0;
  const hasPaidFurniture = paidTables > 0 || paidChairs > 0;
  const hasFurnitureMismatch =
    Boolean(payment) && (reqTables > paidTables || reqChairs > paidChairs);
  const canEditLogistics =
    effectiveStatus === 'recibida' ||
    effectiveStatus === 'en_revision' ||
    effectiveStatus === 'espacio_confirmado' ||
    effectiveStatus === 'pendiente_pago';
  const currentCanopyMode = reg.canopyMode;
  const displayCanopyModeInfo = getCanopyModeInfo(selectedCanopyMode);
  const hasLogisticsChanges =
    !currentCanopyMode ||
    selectedCanopyMode !== currentCanopyMode ||
    assignedTables !== reqTables ||
    assignedChairs !== reqChairs;
  const expectedBaseBs = displayCanopyModeInfo.priceBs;
  const expectedFurnitureUsd =
    assignedTables * PAYMENT_INFO.extraTableUsd +
    assignedChairs * PAYMENT_INFO.extraChairUsd;

  const handleCanopyModeChange = (nextMode) => {
    setSelectedCanopyMode(nextMode);
    setFurnitureSaved(false);
    if (nextMode === 'completo' && (spot === 'Espacio 1' || spot === 'Espacio 2')) {
      setSpot('Toldo completo');
    } else if (nextMode === 'compartido' && spot === 'Toldo completo') {
      setSpot('Espacio 1');
    }
  };

  const handleSaveLogistics = async () => {
    setSaving(true);
    try {
      await updateRegistrationLogistics({
        registrationId: reg.id,
        passToken: reg.passToken,
        canopyMode: selectedCanopyMode,
        requestedTables: assignedTables,
        requestedChairs: assignedChairs,
      });
      await onActionDone();
      setFurnitureSaved(true);
      window.setTimeout(() => setFurnitureSaved(false), 1800);
    } catch (error) {
      console.error('Error updating logistics:', error);
    } finally {
      setSaving(false);
    }
  };

  const runStatusUpdate = async (nextStatus, submissionStatus = '') => {
    setSaving(true);
    try {
      const keepAssignment = nextStatus === 'pago_verificado';
      await updateRegistrationStatus({
        registrationId: reg.id,
        passToken: reg.passToken,
        nextStatus,
        assignedCanopy: keepAssignment ? canopy : '',
        assignedSpot: keepAssignment ? spot : '',
        adminNote: note,
        submissionId: payment?.id || '',
        submissionStatus,
        ...(canEditLogistics
          ? {
              canopyMode: selectedCanopyMode,
              requestedTables: assignedTables,
              requestedChairs: assignedChairs,
            }
          : {}),
      });
      await onActionDone();
    } catch (error) {
      console.error('Error updating registration:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <EditorialCard hoverable={false} className="admin-reg-card">
      <div className="admin-reg-card__top">
        <div>
          <div className="admin-reg-card__meta-line">
            <span className="admin-reg-card__cat">
              {CATEGORY_LABELS[reg.category] || reg.category}
            </span>
            <span className="admin-reg-card__date">
              Registrado: {formatTimestamp(reg.createdAt)} · ID: <code>{reg.id}</code>
            </span>
          </div>
          <h3 className="admin-reg-card__brand">{reg.brandName}</h3>
          <p className="admin-reg-card__owner">
            <strong>Responsable:</strong> {reg.firstName} {reg.lastName} ·{' '}
            <strong>Cédula:</strong> {reg.cedula} · <strong>WhatsApp:</strong>{' '}
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noreferrer"
              className="admin-inline-link"
            >
              {reg.whatsapp}
            </a>
          </p>
        </div>
        <Badge tone={effectiveStatus === 'pago_verificado' ? 'pine' : 'crimson'}>
          {STATUS_LABELS[effectiveStatus] || effectiveStatus}
        </Badge>
      </div>

      <div className="admin-reg-card__specs">
        <div>
          <span>Productos a vender</span>
          <p>{reg.products}</p>
        </div>
        <div>
          <span>Medidas de mesa</span>
          <p>
            Ancho {reg.tableWidthCm} cm × Fondo {reg.tableDepthCm} cm
          </p>
        </div>
        <div>
          <span>Equipos y mobiliario</span>
          <p>{reg.equipment}</p>
        </div>
        <div>
          <span>Electricidad</span>
          <p>{reg.needsElectricity ? `Sí — ${reg.electricityDetails}` : 'No requiere'}</p>
        </div>
        <div>
          <span>Modalidad de toldo</span>
          <p>
            {displayCanopyModeInfo.label} ({formatBs(displayCanopyModeInfo.priceBs)})
            {!currentCanopyMode && ' · Sin definir en registro previo'}
          </p>
        </div>
        <div>
          <span>Puesto asignado</span>
          <p>
            {reg.assignedCanopy || pass?.assignedCanopy
              ? `${reg.assignedCanopy || pass?.assignedCanopy} · ${
                  reg.assignedSpot || pass?.assignedSpot || 'Sin espacio'
                }`
              : 'Sin asignar todavía'}
          </p>
        </div>
        <div className="admin-reg-card__furniture">
          <span>Mobiliario adicional (Mesas / Sillas)</span>
          <div className="admin-furniture-badges">
            <span
              className={`admin-furniture-badge ${
                hasRequestedFurniture ? 'admin-furniture-badge--requested' : ''
              }`}
            >
              {hasRequestedFurniture
                ? `Solicitó en registro: ${formatFurnitureSummary(reqTables, reqChairs)}`
                : 'No solicitó en registro'}
            </span>

            {payment && (
              <span
                className={`admin-furniture-badge ${
                  hasPaidFurniture
                    ? effectiveStatus === 'pago_verificado'
                      ? 'admin-furniture-badge--paid'
                      : 'admin-furniture-badge--pending'
                    : ''
                }`}
              >
                {hasPaidFurniture
                  ? `${
                      effectiveStatus === 'pago_verificado'
                        ? 'Pagó (verificado)'
                        : 'Incluyó en pago (por verificar)'
                    }: ${formatFurnitureSummary(paidTables, paidChairs)}`
                  : 'Sin mobiliario adicional en pago'}
              </span>
            )}

            {hasFurnitureMismatch && (
              <span className="admin-furniture-badge admin-furniture-badge--warn">
                Atención: solicitó más mobiliario del incluido en el pago
              </span>
            )}
          </div>
        </div>
      </div>

      {payment && (
        <div className="admin-payment-box">
          <div className="admin-payment-box__details">
            <strong>Comprobante Pago Móvil ({payment.status}):</strong>
            <span>
              Banco: {payment.bank} · Tel pagador: {payment.payerPhone} · Ref:{' '}
              <code>{payment.referenceNumber}</code> · Bs.{' '}
              {Number(payment.amountBs).toLocaleString('es-VE', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              {payment.canopyMode && ` · ${getCanopyModeInfo(payment.canopyMode).label}`}
              {Number(payment.totalUsd) > 0 && ` · Total: $${Number(payment.totalUsd)} USD`}
              {hasPaidFurniture
                ? ` (incluye ${formatFurnitureSummary(paidTables, paidChairs)})`
                : ''}
            </span>
          </div>
          {payment.receiptDataUrl && (
            <button
              type="button"
              className="admin-receipt-btn"
              onClick={() => onPreviewReceipt(payment.receiptDataUrl, reg.brandName)}
            >
              <img
                src={payment.receiptDataUrl}
                alt={`Capture de pago de ${reg.brandName}`}
                className="admin-receipt-thumb"
              />
              <span>Ampliar capture</span>
            </button>
          )}
        </div>
      )}

      <div className="admin-reg-card__controls">
        {canEditLogistics && (
          <div className="admin-furniture-assign">
            <div className="admin-furniture-assign__items">
              <div className="admin-canopy-toggle" role="group" aria-label={`Modalidad de toldo de ${reg.brandName}`}>
                <span>Toldo:</span>
                {CANOPY_MODES.map((mode) => (
                  <label key={mode.id} className="admin-canopy-pill">
                    <input
                      type="radio"
                      name={`canopyMode-${reg.id}`}
                      value={mode.id}
                      checked={selectedCanopyMode === mode.id}
                      disabled={saving}
                      onChange={() => handleCanopyModeChange(mode.id)}
                    />
                    <span>
                      {mode.id === 'compartido' ? 'Compartido' : 'Solo'} ({formatBs(mode.priceBs)})
                    </span>
                  </label>
                ))}
              </div>

              <div className="admin-furniture-assign__item">
                <span>Mesas (+${PAYMENT_INFO.extraTableUsd})</span>
                <div className="addon-stepper" role="group" aria-label={`Mesas asignadas a ${reg.brandName}`}>
                  <button
                    type="button"
                    className="addon-stepper__btn"
                    aria-label="Quitar mesa"
                    disabled={saving || assignedTables <= 0}
                    onClick={() => {
                      setAssignedTables((v) => Math.max(0, v - 1));
                      setFurnitureSaved(false);
                    }}
                  >
                    −
                  </button>
                  <span className="addon-stepper__val">{assignedTables}</span>
                  <button
                    type="button"
                    className="addon-stepper__btn"
                    aria-label="Agregar mesa"
                    disabled={saving || assignedTables >= 10}
                    onClick={() => {
                      setAssignedTables((v) => Math.min(10, v + 1));
                      setFurnitureSaved(false);
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="admin-furniture-assign__item">
                <span>Sillas (+${PAYMENT_INFO.extraChairUsd})</span>
                <div className="addon-stepper" role="group" aria-label={`Sillas asignadas a ${reg.brandName}`}>
                  <button
                    type="button"
                    className="addon-stepper__btn"
                    aria-label="Quitar silla"
                    disabled={saving || assignedChairs <= 0}
                    onClick={() => {
                      setAssignedChairs((v) => Math.max(0, v - 1));
                      setFurnitureSaved(false);
                    }}
                  >
                    −
                  </button>
                  <span className="addon-stepper__val">{assignedChairs}</span>
                  <button
                    type="button"
                    className="addon-stepper__btn"
                    aria-label="Agregar silla"
                    disabled={saving || assignedChairs >= 10}
                    onClick={() => {
                      setAssignedChairs((v) => Math.min(10, v + 1));
                      setFurnitureSaved(false);
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-furniture-assign__actions">
              <span className="admin-furniture-assign__total">
                Base: <strong>{formatBs(expectedBaseBs)}</strong>
                {expectedFurnitureUsd > 0 && ` + $${expectedFurnitureUsd} USD mobiliario`}
              </span>
              <Button
                variant="outline-dark"
                size="sm"
                disabled={saving || !hasLogisticsChanges}
                onClick={handleSaveLogistics}
              >
                {furnitureSaved ? 'Guardado ✓' : 'Guardar cambios'}
              </Button>
            </div>
          </div>
        )}

        <div className="admin-assign-grid">
          <div className="form-field">
            <label htmlFor={`canopy-${reg.id}`}>Toldo</label>
            <input
              id={`canopy-${reg.id}`}
              type="text"
              value={canopy}
              onChange={(e) => setCanopy(e.target.value)}
              placeholder="Ej. Toldo 2"
            />
          </div>
          <div className="form-field">
            <label htmlFor={`spot-${reg.id}`}>Espacio en toldo</label>
            <select
              id={`spot-${reg.id}`}
              value={spot}
              onChange={(e) => setSpot(e.target.value)}
            >
              <option value="Espacio 1">Espacio 1</option>
              <option value="Espacio 2">Espacio 2</option>
              <option value="Toldo completo">Toldo completo</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor={`note-${reg.id}`}>Nota opcional</label>
            <input
              id={`note-${reg.id}`}
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nota visible en su pase..."
            />
          </div>
        </div>

        <div className="admin-btn-row">
          <Button variant="outline-dark" size="sm" onClick={handleCopyLink}>
            {copiedPass ? 'Enlace copiado ✓' : 'Copiar enlace privado'}
          </Button>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="btn btn--outline-dark btn--sm"
          >
            <Icon name="whatsapp" className="footer__wa-icon" />
            <span>Enviar por WhatsApp</span>
          </a>

          {effectiveStatus === 'recibida' && (
            <Button
              variant="gold"
              size="sm"
              disabled={saving}
              onClick={() => runStatusUpdate('espacio_confirmado')}
            >
              Aprobar espacio (Paso 2)
            </Button>
          )}

          {(effectiveStatus === 'pago_en_revision' || effectiveStatus === 'pago_verificado') && (
            <Button
              variant="outline-dark"
              size="sm"
              disabled={saving}
              onClick={() => runStatusUpdate('espacio_confirmado', payment ? 'rechazado' : '')}
            >
              Devolver a antes de pagar
            </Button>
          )}

          {effectiveStatus !== 'pago_verificado' && (
            <Button
              variant="crimson"
              size="sm"
              disabled={saving}
              onClick={() => runStatusUpdate('pago_verificado', payment ? 'verificado' : '')}
            >
              Verificar pago y asignar mesa
            </Button>
          )}
        </div>
      </div>
    </EditorialCard>
  );
}

export function AdminPage({ onNavigateHome }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [passes, setPasses] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [filter, setFilter] = useState('all');
  const [receiptPreview, setReceiptPreview] = useState(null);

  useEffect(() => {
    const unsub = subscribeAdminAuth((adminUser) => {
      setUser(adminUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const data = await fetchAdminDashboardData();
      setRegistrations(data.registrations);
      setPayments(data.payments);
      setPasses(data.passes || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    async function initFetch() {
      try {
        const data = await fetchAdminDashboardData();
        if (!cancelled) {
          setRegistrations(data.registrations);
          setPayments(data.payments);
          setPasses(data.passes || []);
        }
      } catch (error) {
        console.error('Error loading admin data:', error);
      }
    }

    initFetch();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      await loginAdmin(email, password);
    } catch (error) {
      console.error('Login error:', error);
      setAuthError('Credenciales inválidas o usuario sin permisos de administrador.');
    } finally {
      setSigningIn(false);
    }
  };

  const paymentsByRegId = useMemo(() => {
    const map = {};
    for (const p of payments) {
      if (!map[p.registrationId]) {
        map[p.registrationId] = p;
      }
    }
    return map;
  }, [payments]);

  const passesByToken = useMemo(() => {
    const map = {};
    for (const pass of passes) {
      map[pass.passToken] = pass;
    }
    return map;
  }, [passes]);

  const enrichedRegs = useMemo(() => {
    return registrations.map((reg) => {
      const pass = passesByToken[reg.passToken];
      const payment = paymentsByRegId[reg.id];
      const effectiveStatus = getEffectiveStatus(reg, pass, payment);
      return { reg, pass, payment, effectiveStatus };
    });
  }, [registrations, passesByToken, paymentsByRegId]);

  const logisticsStats = useMemo(() => {
    const active = enrichedRegs.filter(
      ({ effectiveStatus }) =>
        effectiveStatus !== 'rechazada' && effectiveStatus !== 'cancelada'
    );
    const pendingReview = active.filter(
      ({ effectiveStatus }) =>
        effectiveStatus === 'recibida' || effectiveStatus === 'en_revision'
    ).length;
    const pendingVerify = active.filter(
      ({ effectiveStatus }) => effectiveStatus === 'pago_en_revision'
    ).length;
    const verified = active.filter(
      ({ effectiveStatus }) => effectiveStatus === 'pago_verificado'
    ).length;
    const confirmedOrVerified = active.filter(
      ({ effectiveStatus }) =>
        effectiveStatus === 'espacio_confirmado' ||
        effectiveStatus === 'pendiente_pago' ||
        effectiveStatus === 'pago_en_revision' ||
        effectiveStatus === 'pago_verificado'
    );
    const electricityCount = active.filter(({ reg }) => Boolean(reg.needsElectricity)).length;
    const estimatedCanopies = Math.ceil(
      confirmedOrVerified.reduce(
        (sum, { reg }) => sum + (reg.canopyMode === 'completo' ? 1 : 0.5),
        0
      )
    );
    const requestedTables = active.reduce(
      (sum, { reg }) => sum + (Number(reg.requestedTables) || 0),
      0
    );
    const requestedChairs = active.reduce(
      (sum, { reg }) => sum + (Number(reg.requestedChairs) || 0),
      0
    );
    const paidTables = active.reduce(
      (sum, { payment, effectiveStatus }) =>
        effectiveStatus === 'pago_verificado' ? sum + (Number(payment?.extraTables) || 0) : sum,
      0
    );
    const paidChairs = active.reduce(
      (sum, { payment, effectiveStatus }) =>
        effectiveStatus === 'pago_verificado' ? sum + (Number(payment?.extraChairs) || 0) : sum,
      0
    );

    return {
      total: active.length,
      pendingReview,
      pendingVerify,
      verified,
      estimatedCanopies,
      electricityCount,
      requestedTables,
      requestedChairs,
      paidTables,
      paidChairs,
    };
  }, [enrichedRegs]);

  const filteredRegs = useMemo(() => {
    switch (filter) {
      case 'pending':
        return enrichedRegs.filter(
          ({ effectiveStatus }) =>
            effectiveStatus === 'recibida' || effectiveStatus === 'en_revision'
        );
      case 'awaiting_payment':
        return enrichedRegs.filter(
          ({ effectiveStatus }) =>
            effectiveStatus === 'espacio_confirmado' || effectiveStatus === 'pendiente_pago'
        );
      case 'verify_payment':
        return enrichedRegs.filter(({ effectiveStatus }) => effectiveStatus === 'pago_en_revision');
      case 'verified':
        return enrichedRegs.filter(({ effectiveStatus }) => effectiveStatus === 'pago_verificado');
      default:
        return enrichedRegs;
    }
  }, [enrichedRegs, filter]);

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

          <h1 className="reg-hero__title">Panel Organizador · +Usemistas</h1>
          <p className="reg-hero__desc">
            Aprueba postulaciones, envía enlaces de Pago Móvil por WhatsApp y asigna toldos y espacios.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          {!authReady && <div className="reg-loading">Verificando sesión...</div>}

          {authReady && !user && (
            <div className="admin-login-wrap">
              <form className="reg-form-card" onSubmit={handleLogin}>
                <h2 className="reg-fieldset__title">Iniciar sesión</h2>
                <div className="form-field">
                  <label htmlFor="admin-email">Correo electrónico</label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="admin-password">Contraseña</label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {authError && <div className="reg-alert-error">{authError}</div>}
                <Button type="submit" variant="crimson" size="lg" disabled={signingIn}>
                  {signingIn ? 'Ingresando...' : 'Entrar al panel'}
                </Button>
              </form>
            </div>
          )}

          {authReady && user && (
            <div className="admin-dashboard">
              <div className="admin-stats-grid" aria-label="Resumen logístico del bazar">
                <div className="admin-stat-card">
                  <span>Postulaciones activas</span>
                  <strong>{logisticsStats.total}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Por aprobar / Verificar pago</span>
                  <strong>
                    {logisticsStats.pendingReview} / {logisticsStats.pendingVerify}
                  </strong>
                </div>
                <div className="admin-stat-card admin-stat-card--pine">
                  <span>Pagos verificados</span>
                  <strong>
                    {logisticsStats.verified} / {MAX_BOOTH_SPOTS}
                  </strong>
                </div>
                <div className="admin-stat-card">
                  <span>Toldos 3 × 3 m est.</span>
                  <strong>{logisticsStats.estimatedCanopies}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Piden electricidad</span>
                  <strong>{logisticsStats.electricityCount}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Mesas (pag. / sol.)</span>
                  <strong>
                    {logisticsStats.paidTables} / {logisticsStats.requestedTables}
                  </strong>
                </div>
                <div className="admin-stat-card">
                  <span>Sillas (pag. / sol.)</span>
                  <strong>
                    {logisticsStats.paidChairs} / {logisticsStats.requestedChairs}
                  </strong>
                </div>
              </div>

              <div className="admin-toolbar">
                <div className="admin-filters">
                  {FILTER_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`admin-filter-pill ${filter === tab.id ? 'admin-filter-pill--active' : ''}`}
                      onClick={() => setFilter(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="admin-toolbar__actions">
                  <Button variant="outline-dark" size="sm" onClick={loadData} disabled={loadingData}>
                    {loadingData ? 'Actualizando...' : 'Actualizar'}
                  </Button>
                  <Button variant="crimson" size="sm" onClick={logoutAdmin}>
                    Cerrar sesión
                  </Button>
                </div>
              </div>

              {filteredRegs.length === 0 ? (
                <EditorialCard hoverable={false} className="pass-card pass-card--center">
                  <p>No hay registros en esta categoría por ahora.</p>
                </EditorialCard>
              ) : (
                <div className="admin-list">
                  {filteredRegs.map(({ reg, pass, payment, effectiveStatus }) => (
                    <RegistrationAdminCard
                      key={reg.id}
                      reg={reg}
                      pass={pass}
                      payment={payment}
                      effectiveStatus={effectiveStatus}
                      onActionDone={loadData}
                      onPreviewReceipt={(url, brandName) =>
                        setReceiptPreview({ url, brandName })
                      }
                    />
                  ))}
                </div>
              )}

              {receiptPreview && (
                <div
                  className="modal-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Capture de pago de ${receiptPreview.brandName}`}
                  onClick={() => setReceiptPreview(null)}
                >
                  <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
                    <div className="lightbox-card__header">
                      <strong>Capture de pago · {receiptPreview.brandName}</strong>
                      <button
                        type="button"
                        className="copy-chip"
                        onClick={() => setReceiptPreview(null)}
                      >
                        Cerrar
                      </button>
                    </div>
                    <img
                      src={receiptPreview.url}
                      alt={`Comprobante de ${receiptPreview.brandName}`}
                      className="lightbox-card__img"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
