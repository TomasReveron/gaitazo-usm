import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchAdminDashboardData,
  loginAdmin,
  logoutAdmin,
  subscribeAdminAuth,
  updateRegistrationStatus,
} from '../../services/adminService';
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
  const [spot, setSpot] = useState(reg.assignedSpot || 'Espacio 1');
  const [note, setNote] = useState(reg.adminNote || '');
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
        {reg.category === 'comida' && (
          <div>
            <span>Preparación de comida</span>
            <p>
              {reg.foodPrepMode === 'en_lugar'
                ? 'La preparará en el lugar'
                : 'La llevará lista para servir'}
            </p>
          </div>
        )}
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
              <option value="Espacio 3">Espacio 3</option>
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
    const cookOnSiteCount = active.filter(
      ({ reg }) => reg.category === 'comida' && reg.foodPrepMode === 'en_lugar'
    ).length;
    const estimatedCanopies = Math.ceil(confirmedOrVerified.length / 3);

    return {
      total: active.length,
      pendingReview,
      pendingVerify,
      verified,
      estimatedCanopies,
      electricityCount,
      cookOnSiteCount,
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
                  <strong>{logisticsStats.verified}</strong>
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
                  <span>Comida en el lugar</span>
                  <strong>{logisticsStats.cookOnSiteCount}</strong>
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
