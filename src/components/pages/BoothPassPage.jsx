import { useEffect, useState } from 'react';
import bvcLogo from '../../assets/bvc-logo.webp';
import {
  CANOPY_ZONES,
  EVENT_INFO,
  getCanopyModeInfo,
  PAYMENT_INFO,
  USEMISTAS_CONTACTS,
  VENEZUELA_BANKS,
} from '../../data/eventData';
import { useBcvRate } from '../../hooks/useBcvRate';
import { formatBs, roundBs } from '../../services/bcvService';
import { getBoothPassByToken, submitPaymentForPass } from '../../services/registrationsService';
import { compressReceiptImage } from '../../utils/imageCompress';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CustomSelect } from '../ui/CustomSelect';
import { EditorialCard } from '../ui/EditorialCard';
import { FurnitureAddonSelector } from '../ui/FurnitureAddonSelector';
import { FestiveDivider, Icon, OrnamentIcon, PineBranchDecor } from '../ui/Icons';

const STATUS_META = {
  recibida: { label: 'Solicitud recibida', tone: 'pine', step: 1 },
  en_revision: { label: 'En revisión', tone: 'pine', step: 1 },
  espacio_confirmado: { label: 'Espacio aprobado · Pendiente de pago', tone: 'crimson', step: 2 },
  pendiente_pago: { label: 'Pendiente de pago', tone: 'crimson', step: 2 },
  pago_en_revision: { label: 'Pago enviado · En verificación', tone: 'gold-outline', step: 3 },
  pago_verificado: { label: 'Pago verificado · Puesto confirmado', tone: 'pine', step: 4 },
  rechazada: { label: 'No aprobada', tone: 'crimson', step: 1 },
  cancelada: { label: 'Cancelada', tone: 'crimson', step: 1 },
};

export function BoothPassPage({ onNavigateHome }) {
  const [passToken] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('t') || '';
  });

  const [passData, setPassData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [extraTables, setExtraTables] = useState(0);
  const [extraChairs, setExtraChairs] = useState(0);

  const canopyModeInfo = getCanopyModeInfo(passData?.canopyMode);
  const basePriceBs = canopyModeInfo.priceBs;
  const furnitureUsd =
    extraTables * PAYMENT_INFO.extraTableUsd + extraChairs * PAYMENT_INFO.extraChairUsd;

  const bcv = useBcvRate(furnitureUsd);
  const totalBs =
    furnitureUsd === 0
      ? basePriceBs
      : bcv.amountBs !== null
        ? roundBs(basePriceBs + bcv.amountBs)
        : null;

  const [bank, setBank] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [amountBs, setAmountBs] = useState('');
  const [amountTouched, setAmountTouched] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [compressingReceipt, setCompressingReceipt] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchPass() {
      if (!passToken) {
        if (!cancelled) {
          setLoading(false);
          setLoadError('No se encontró un código de pase válido en este enlace.');
        }
        return;
      }

      try {
        const data = await getBoothPassByToken(passToken);
        if (cancelled) return;
        if (!data) {
          setLoadError('Este enlace no corresponde a un registro activo.');
        } else {
          setPassData(data);
          setExtraTables(Number(data.requestedTables) || 0);
          setExtraChairs(Number(data.requestedChairs) || 0);
        }
      } catch (error) {
        console.error('Error al cargar el pase:', error);
        if (!cancelled) {
          setLoadError('No pudimos consultar tu estado en este momento. Inténtalo nuevamente.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchPass();
    return () => {
      cancelled = true;
    };
  }, [passToken]);

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(''), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const handleReceiptChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCompressingReceipt(true);
    setFormErrors((prev) => ({ ...prev, receipt: '' }));
    try {
      const compressed = await compressReceiptImage(file);
      setReceiptDataUrl(compressed);
      setReceiptFileName(file.name);
    } catch (error) {
      setReceiptDataUrl('');
      setReceiptFileName('');
      setFormErrors((prev) => ({
        ...prev,
        receipt: error.message || 'No se pudo procesar el capture del pago.',
      }));
    } finally {
      setCompressingReceipt(false);
    }
  };

  const displayedAmountBs = amountTouched
    ? amountBs
    : totalBs !== null
      ? totalBs.toFixed(2)
      : amountBs;

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    setPaymentError('');

    const nextErrors = {};
    if (!bank.trim()) nextErrors.bank = 'Indica el banco desde donde realizaste el Pago Móvil.';
    if (payerPhone.trim().length < 7) nextErrors.payerPhone = 'Ingresa el teléfono pagador.';
    const parsedAmount = Number(displayedAmountBs);
    if (
      !displayedAmountBs ||
      Number.isNaN(parsedAmount) ||
      parsedAmount <= 0 ||
      parsedAmount > 100000000
    ) {
      nextErrors.amountBs = 'Ingresa el monto exacto pagado en Bs.';
    }
    if (referenceNumber.trim().length < 4) {
      nextErrors.referenceNumber = 'Ingresa el número de referencia de la operación.';
    }
    if (!receiptDataUrl) {
      nextErrors.receipt = 'Debes subir el capture del comprobante de pago.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setSubmittingPayment(true);
    try {
      await submitPaymentForPass({
        passToken: passData.passToken,
        registrationId: passData.registrationId,
        brandName: passData.brandName,
        bank,
        referenceNumber,
        amountBs: parsedAmount,
        payerPhone,
        receiptDataUrl,
        canopyMode: canopyModeInfo.id,
        extraTables,
        extraChairs,
      });
      setPassData((prev) => ({ ...prev, status: 'pago_en_revision' }));
    } catch (error) {
      console.error('Error al registrar pago:', error);
      setPaymentError(
        'No pudimos registrar tu referencia en este momento. Intenta de nuevo o escríbenos por WhatsApp.'
      );
    } finally {
      setSubmittingPayment(false);
    }
  };

  const meta = STATUS_META[passData?.status] || STATUS_META.recibida;
  const canPay =
    passData &&
    (passData.status === 'espacio_confirmado' || passData.status === 'pendiente_pago');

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

          <Badge tone="gold-outline">
            <Icon name="sparkles" className="reg-hero__badge-icon" />
            <span>{EVENT_INFO.title} · Portal de tu Emprendimiento</span>
          </Badge>

          <h1 className="reg-hero__title">
            {passData ? passData.brandName : 'Estado de tu postulación'}
          </h1>
          <p className="reg-hero__desc">
            Sigue el avance de tu registro, realiza tu Pago Móvil una vez aprobado y consulta tu mesa asignada.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container pass-container">
          {loading && <div className="reg-loading">Consultando estado de tu registro...</div>}

          {!loading && loadError && (
            <EditorialCard hoverable={false} className="pass-card pass-card--center">
              <h2 className="reg-success-card__title">Enlace no disponible</h2>
              <p className="pass-card__lead">{loadError}</p>
              <Button variant="crimson" size="md" onClick={() => onNavigateHome('#inicio')}>
                Volver al inicio
              </Button>
            </EditorialCard>
          )}

          {!loading && passData && (
            <>
              {/* Visual 4-Step Progress Bar */}
              <div className="pass-progress" aria-label="Progreso de tu solicitud">
                {[
                  { num: 1, title: 'Recibido' },
                  { num: 2, title: 'Aprobado' },
                  { num: 3, title: 'Pago en revisión' },
                  { num: 4, title: 'Mesa asignada' },
                ].map((step) => {
                  const done = meta.step >= step.num;
                  return (
                    <div
                      key={step.num}
                      className={`pass-step ${done ? 'pass-step--done' : ''}`}
                    >
                      <span className="pass-step__dot">{done ? '✓' : step.num}</span>
                      <span className="pass-step__label">{step.title}</span>
                    </div>
                  );
                })}
              </div>

              {/* Status 1: Pending review */}
              {(passData.status === 'recibida' || passData.status === 'en_revision') && (
                <EditorialCard withPineCorners hoverable={false} className="pass-card pass-card--center">
                  <Badge tone="pine">{meta.label}</Badge>
                  <h2 className="reg-success-card__title">Estamos revisando tu espacio</h2>
                  <p className="pass-card__lead">
                    El equipo organizador está validando las medidas de tu mesa ({passData.tableWidthCm} × {passData.tableDepthCm} cm), tu modalidad ({canopyModeInfo.label}) y disponibilidad. Apenas quede aprobado, te enviaremos confirmación por WhatsApp para que puedas completar el Paso 2 desde este mismo enlace.
                  </p>
                </EditorialCard>
              )}

              {/* Status 2: Approved -> Step 2 Payment (ONLY Pago Móvil + Bank Logo) */}
              {canPay && (
                <div className="pass-pay-layout">
                  <EditorialCard hoverable={false} className="pass-card">
                    <Badge tone="crimson">{meta.label}</Badge>
                    <h2 className="pass-card__title">Paso 2: Realiza tu Pago Móvil</h2>
                    <p className="pass-card__lead">
                      Tu espacio en el Bazar Navideño USM fue pre-aprobado en modalidad{' '}
                      <strong>{canopyModeInfo.label}</strong>. Realiza el Pago Móvil por{' '}
                      <strong>
                        {totalBs !== null
                          ? formatBs(totalBs)
                          : `${formatBs(basePriceBs)} + $${furnitureUsd} USD (tasa ${PAYMENT_INFO.rateSource})`}
                      </strong>{' '}
                      y registra los datos de tu comprobante.
                    </p>

                    <FurnitureAddonSelector
                      tables={extraTables}
                      chairs={extraChairs}
                      onTablesChange={(next) => {
                        setExtraTables(next);
                        setAmountTouched(false);
                      }}
                      onChairsChange={(next) => {
                        setExtraChairs(next);
                        setAmountTouched(false);
                      }}
                      title="¿Deseas agregar mesas o sillas?"
                      subtitle="Ajusta el mobiliario adicional antes de transferir; el monto en Bs. se actualiza automáticamente."
                    />

                    <div className="bank-box">
                      <div className="bank-box__header">
                        <img
                          src={bvcLogo}
                          alt="Banco Venezolano de Crédito"
                          width={240}
                          height={240}
                          decoding="async"
                          className="bank-box__img"
                        />
                        <div className="bank-box__title-group">
                          <strong>{PAYMENT_INFO.bank}</strong>
                          <span>PAGO MÓVIL · BANCO {PAYMENT_INFO.bankCode}</span>
                        </div>
                      </div>

                      <div className="bank-box__rows">
                        <div className="bank-row">
                          <span>Teléfono</span>
                          <div className="bank-row__val">
                            <strong>{PAYMENT_INFO.phone}</strong>
                            <button
                              type="button"
                              className="copy-chip"
                              onClick={() => handleCopy('phone', PAYMENT_INFO.phone)}
                            >
                              {copiedField === 'phone' ? 'Copiado ✓' : 'Copiar'}
                            </button>
                          </div>
                        </div>

                        <div className="bank-row">
                          <span>Cédula</span>
                          <div className="bank-row__val">
                            <strong>{PAYMENT_INFO.cedula}</strong>
                            <button
                              type="button"
                              className="copy-chip"
                              onClick={() => handleCopy('cedula', PAYMENT_INFO.cedula)}
                            >
                              {copiedField === 'cedula' ? 'Copiado ✓' : 'Copiar'}
                            </button>
                          </div>
                        </div>

                        <div className="bank-row bank-row--amount">
                          <div>
                            <span>Monto ({canopyModeInfo.label})</span>
                            {furnitureUsd > 0 && (
                              <small className="bank-row__sub">
                                Toldo {formatBs(basePriceBs)}
                                {extraTables > 0
                                  ? ` + ${extraTables} mesa${extraTables > 1 ? 's' : ''}`
                                  : ''}
                                {extraChairs > 0
                                  ? ` + ${extraChairs} silla${extraChairs > 1 ? 's' : ''}`
                                  : ''}
                                {bcv.amountBsFormatted ? ` (${bcv.amountBsFormatted} BCV)` : ''}
                              </small>
                            )}
                          </div>
                          <div className="bank-row__val">
                            {totalBs !== null ? (
                              <>
                                <strong>{formatBs(totalBs)}</strong>
                                <button
                                  type="button"
                                  className="copy-chip"
                                  onClick={() => handleCopy('amount', totalBs.toFixed(2))}
                                >
                                  {copiedField === 'amount' ? 'Copiado ✓' : 'Copiar'}
                                </button>
                              </>
                            ) : (
                              <strong>
                                {bcv.loading
                                  ? 'Consultando BCV...'
                                  : `${formatBs(basePriceBs)} + $${furnitureUsd} USD (${PAYMENT_INFO.rateSource})`}
                              </strong>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </EditorialCard>

                  <form className="reg-form-card" onSubmit={handlePaymentSubmit} noValidate>
                    <div className="reg-fieldset">
                      <h3 className="reg-fieldset__title">Registrar comprobante</h3>
                      <p className="reg-fieldset__sub">
                        Todos los campos son obligatorios para verificar tu pago.
                      </p>

                      <div className="form-field">
                        <label htmlFor="pay-bank">
                          Banco emisor <span className="req">*</span>
                        </label>
                        <CustomSelect
                          id="pay-bank"
                          options={VENEZUELA_BANKS}
                          value={bank}
                          placeholder="Selecciona el banco de origen"
                          onChange={(val) => {
                            setBank(val);
                            setFormErrors((p) => ({ ...p, bank: '' }));
                          }}
                          hasError={Boolean(formErrors.bank)}
                        />
                        {formErrors.bank && <span className="field-error">{formErrors.bank}</span>}
                      </div>

                      <div className="form-field">
                        <label htmlFor="pay-phone">
                          Teléfono desde donde pagaste <span className="req">*</span>
                        </label>
                        <input
                          id="pay-phone"
                          type="tel"
                          required
                          placeholder="Ej. +58 412-1234567"
                          value={payerPhone}
                          onChange={(e) => {
                            setPayerPhone(e.target.value);
                            setFormErrors((p) => ({ ...p, payerPhone: '' }));
                          }}
                          aria-invalid={Boolean(formErrors.payerPhone)}
                        />
                        {formErrors.payerPhone && (
                          <span className="field-error">{formErrors.payerPhone}</span>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="pay-amount">
                          Monto transferido (Bs.) <span className="req">*</span>
                        </label>
                        <input
                          id="pay-amount"
                          type="number"
                          step="0.01"
                          min="1"
                          required
                          placeholder="Monto exacto en Bs."
                          value={displayedAmountBs}
                          onChange={(e) => {
                            setAmountTouched(true);
                            setAmountBs(e.target.value);
                            setFormErrors((p) => ({ ...p, amountBs: '' }));
                          }}
                          aria-invalid={Boolean(formErrors.amountBs)}
                        />
                        {formErrors.amountBs && (
                          <span className="field-error">{formErrors.amountBs}</span>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="pay-ref">
                          Número de referencia <span className="req">*</span>
                        </label>
                        <input
                          id="pay-ref"
                          type="text"
                          required
                          placeholder="Ej. 00458912"
                          value={referenceNumber}
                          onChange={(e) => {
                            setReferenceNumber(e.target.value);
                            setFormErrors((p) => ({ ...p, referenceNumber: '' }));
                          }}
                          aria-invalid={Boolean(formErrors.referenceNumber)}
                        />
                        {formErrors.referenceNumber && (
                          <span className="field-error">{formErrors.referenceNumber}</span>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="pay-receipt">
                          Capture del comprobante de pago <span className="req">*</span>
                        </label>

                        {receiptDataUrl ? (
                          <div className="receipt-preview">
                            <img
                              src={receiptDataUrl}
                              alt="Vista previa del capture de pago"
                              className="receipt-preview__img"
                            />
                            <div className="receipt-preview__meta">
                              <span>{receiptFileName || 'Capture cargado'}</span>
                              <label htmlFor="pay-receipt" className="copy-chip receipt-change-btn">
                                Cambiar capture
                              </label>
                            </div>
                          </div>
                        ) : (
                          <label
                            htmlFor="pay-receipt"
                            className={`receipt-upload ${formErrors.receipt ? 'receipt-upload--error' : ''}`}
                          >
                            <strong>
                              {compressingReceipt
                                ? 'Procesando imagen...'
                                : 'Subir capture del Pago Móvil'}
                            </strong>
                            <span>JPG, PNG o WebP (se comprime automáticamente)</span>
                          </label>
                        )}

                        <input
                          id="pay-receipt"
                          type="file"
                          accept="image/*"
                          required
                          className="sr-only-input"
                          onChange={handleReceiptChange}
                        />
                        {formErrors.receipt && (
                          <span className="field-error">{formErrors.receipt}</span>
                        )}
                      </div>
                    </div>

                    {paymentError && (
                      <div className="reg-alert-error" role="alert">
                        {paymentError}
                      </div>
                    )}

                    <Button
                      type="submit"
                      variant="crimson"
                      size="lg"
                      disabled={submittingPayment || compressingReceipt}
                    >
                      {submittingPayment ? 'Enviando referencia...' : 'Enviar referencia y capture'}
                    </Button>
                  </form>
                </div>
              )}

              {/* Status 3: Payment submitted, awaiting admin verification */}
              {passData.status === 'pago_en_revision' && (
                <EditorialCard withPineCorners hoverable={false} className="pass-card pass-card--center">
                  <OrnamentIcon className="reg-success-card__ornament" />
                  <Badge tone="gold-outline">{meta.label}</Badge>
                  <h2 className="reg-success-card__title">¡Comprobante en verificación!</h2>
                  <p className="pass-card__lead">
                    Ya recibimos tu referencia de Pago Móvil. En cuanto el equipo de <strong>+Usemistas</strong> valide el abono, aquí mismo aparecerá tu número de toldo y el espacio de mesa asignado.
                  </p>
                </EditorialCard>
              )}

              {/* Status 4: Payment Verified -> Digital Booth Pass & Assigned Table */}
              {passData.status === 'pago_verificado' && (
                <EditorialCard withPineCorners hoverable={false} className="pass-card pass-card--center">
                  <OrnamentIcon className="reg-success-card__ornament" />
                  <Badge tone="pine">{meta.label}</Badge>
                  <h2 className="reg-success-card__title">¡Tu puesto está confirmado!</h2>

                  <div className="assigned-spot-banner">
                    <span className="assigned-spot-banner__eyebrow">Ubicación asignada</span>
                    <strong className="assigned-spot-banner__title">
                      {passData.assignedCanopy || 'Toldo por confirmar'} ·{' '}
                      {passData.assignedSpot || 'Espacio asignado'}
                    </strong>
                    <span className="assigned-spot-banner__sub">
                      Mesa registrada: {passData.tableWidthCm} × {passData.tableDepthCm} cm
                    </span>
                  </div>

                  {/* Mini canopy diagram highlighting assigned spot */}
                  <div className="canopy-blueprint pass-mini-map">
                    <span className="canopy-blueprint__dim-top">
                      Vista de tu {passData.assignedCanopy || 'Toldo 3 × 3 m'}
                    </span>
                    {canopyModeInfo.id === 'completo' ||
                    passData.assignedSpot === 'Toldo completo' ? (
                      <div className="canopy-blueprint__grid canopy-blueprint__grid--full">
                        <div className="canopy-zone canopy-zone--active">
                          <span className="canopy-zone__name">Toldo completo (3 × 3 m)</span>
                          <span className="canopy-zone__sub">Tu espacio exclusivo</span>
                        </div>
                      </div>
                    ) : (
                      <div className="canopy-blueprint__grid">
                        {CANOPY_ZONES.map((zone) => {
                          const isMine =
                            passData.assignedSpot &&
                            passData.assignedSpot.toLowerCase() === zone.label.toLowerCase();
                          return (
                            <div
                              key={zone.id}
                              className={`canopy-zone ${isMine ? 'canopy-zone--active' : ''}`}
                            >
                              <span className="canopy-zone__name">{zone.label}</span>
                              <span className="canopy-zone__sub">
                                {isMine ? 'Tu espacio' : 'Otra marca'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {passData.adminNote && (
                    <p className="canopy-card__note">
                      <strong>Nota del equipo:</strong> {passData.adminNote}
                    </p>
                  )}

                  <FestiveDivider />

                  <p className="pass-card__lead">
                    {EVENT_INFO.confirmedDate} · {EVENT_INFO.venue} · {EVENT_INFO.schedule}
                  </p>
                </EditorialCard>
              )}

              {(passData.status === 'rechazada' || passData.status === 'cancelada') && (
                <EditorialCard hoverable={false} className="pass-card pass-card--center">
                  <Badge tone="crimson">{meta.label}</Badge>
                  <h2 className="reg-success-card__title">Postulación cerrada</h2>
                  <p className="pass-card__lead">
                    {passData.adminNote ||
                      'Comunícate con el equipo de +Usemistas por WhatsApp para más detalles.'}
                  </p>
                </EditorialCard>
              )}

              <div className="pass-footer-help">
                <p>¿Consultas? Escríbenos directo por WhatsApp a <strong>+Usemistas</strong>:</p>
                <div className="reg-success-wa-list">
                  {USEMISTAS_CONTACTS.map((c) => (
                    <a
                      key={c.id}
                      href={c.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="modal-finance__chip"
                    >
                      <Icon name="whatsapp" className="modal-finance__icon" />
                      <span>
                        {c.name} ({c.displayPhone})
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
