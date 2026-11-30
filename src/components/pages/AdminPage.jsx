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
  espacio_confirmado: 'Espacio aprobado',
  pendiente_pago: 'Pendiente pago',
  pago_en_revision: 'Pago en revisión',
  pago_verificado: 'Pago verificado',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
};

const FILTER_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Por aprobar' },
  { id: 'awaiting_payment', label: 'Esperando pago' },
  { id: 'verify_payment', label: 'Verificar pago' },
  { id: 'verified', label: 'Verificados' },
];

function RegistrationAdminCard({ reg, payment, onActionDone, onPreviewReceipt }) {
  const [canopy, setCanopy] = useState(reg.assignedCanopy || 'Toldo 1');
  const [spot, setSpot] = useState(reg.assignedSpot || 'Espacio 1');
  const [note, setNote] = useState(reg.adminNote || '');
  const [saving, setSaving] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  const passUrl = `${window.location.origin}/puesto?t=${reg.passToken}`;
  const cleanWa = reg.whatsapp.replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${cleanWa.startsWith('58') ? cleanWa : `58${cleanWa.replace(/^0/, '')}`}?text=${encodeURIComponent(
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
      await updateRegistrationStatus({
        registrationId: reg.id,
        passToken: reg.passToken,
        nextStatus,
        assignedCanopy: nextStatus === 'pago_verificado' ? canopy : reg.assignedCanopy || '',
        assignedSpot: nextStatus === 'pago_verificado' ? spot : reg.assignedSpot || '',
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
          <span className="admin-reg-card__cat">{reg.category}</span>
          <h3 className="admin-reg-card__brand">{reg.brandName}</h3>
          <p className="admin-reg-card__owner">
            {reg.firstName} {reg.lastName} · {reg.cedula} · {reg.whatsapp}
          </p>
        </div>
        <Badge tone={reg.status === 'pago_verificado' ? 'pine' : 'crimson'}>
          {STATUS_LABELS[reg.status] || reg.status}
        </Badge>
      </div>

      <div className="admin-reg-card__specs">
        <div>
          <span>Productos</span>
          <p>{reg.products}</p>
        </div>
        <div>
          <span>Mesa</span>
          <p>
            {reg.tableWidthCm} × {reg.tableDepthCm} cm
          </p>
        </div>
        <div>
          <span>Equipos</span>
          <p>{reg.equipment}</p>
        </div>
        <div>
          <span>Electricidad</span>
          <p>{reg.needsElectricity ? `Sí: ${reg.electricityDetails}` : 'No requiere'}</p>
        </div>
        {reg.category === 'comida' && (
          <div>
            <span>Comida</span>
            <p>{reg.foodPrepMode === 'en_lugar' ? 'Prepara en el lugar' : 'Lista para servir'}</p>
          </div>
        )}
      </div>

      {payment && (
        <div className="admin-payment-box">
          <div className="admin-payment-box__details">
            <strong>Comprobante Pago Móvil enviado ({payment.status}):</strong>
            <span>
              Banco: {payment.bank} · Tel: {payment.payerPhone} · Ref:{' '}
              <code>{payment.referenceNumber}</code> · Bs. {payment.amountBs}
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
          <Button
            variant="outline-dark"
            size="sm"
            onClick={handleCopyLink}
          >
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

          {reg.status === 'recibida' && (
            <Button
              variant="gold"
              size="sm"
              disabled={saving}
              onClick={() => runStatusUpdate('espacio_confirmado')}
            >
              Aprobar espacio (Paso 2)
            </Button>
          )}

          {reg.status !== 'pago_verificado' && (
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

  const filteredRegs = useMemo(() => {
    switch (filter) {
      case 'pending':
        return registrations.filter((r) => r.status === 'recibida' || r.status === 'en_revision');
      case 'awaiting_payment':
        return registrations.filter(
          (r) => r.status === 'espacio_confirmado' || r.status === 'pendiente_pago'
        );
      case 'verify_payment':
        return registrations.filter((r) => r.status === 'pago_en_revision');
      case 'verified':
        return registrations.filter((r) => r.status === 'pago_verificado');
      default:
        return registrations;
    }
  }, [registrations, filter]);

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
                  {filteredRegs.map((reg) => (
                    <RegistrationAdminCard
                      key={reg.id}
                      reg={reg}
                      payment={paymentsByRegId[reg.id]}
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
