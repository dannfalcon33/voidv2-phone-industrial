import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { PHONE_COLOR_SPECS, type PhoneColorId } from '../phone/PhoneMaterials';
import { getFinishOption, STORAGE_PRICES, type StorageTier } from '../data/productConfig';
import { VoidLogoMark } from './VoidLogoMark';

interface ReserveModalProps {
  isOpen: boolean;
  colorId: PhoneColorId;
  storage: StorageTier;
  onClose: () => void;
}

interface ReservationFormData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  acceptTerms: boolean;
}

const INITIAL_FORM: ReservationFormData = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  acceptTerms: false,
};

export function ReserveModal({
  isOpen,
  colorId,
  storage,
  onClose,
}: ReserveModalProps) {
  const [step, setStep] = useState<'form' | 'thanks'>('form');
  const [form, setForm] = useState<ReservationFormData>(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState('');

  const colorSpec = PHONE_COLOR_SPECS[colorId];
  const finishOption = getFinishOption(colorId);
  const price = STORAGE_PRICES[storage];

  const reservationCode = useMemo(() => {
    const seed =
      colorId.charCodeAt(0) * 131 +
      storage.charCodeAt(0) * 37 +
      form.email.length * 19 +
      409;
    return `VD2-${(seed % 9000) + 1000}`;
  }, [colorId, storage, form.email.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setStep('form');
    setForm(INITIAL_FORM);
    setErrorMsg('');
    onClose();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = form.fullName.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedLocation = form.location.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedPhone.length < 7) {
      setErrorMsg('Please enter a valid contact phone number.');
      return;
    }
    if (trimmedLocation.length < 2) {
      setErrorMsg('Please specify your shipping city and country.');
      return;
    }
    if (!form.acceptTerms) {
      setErrorMsg('Please accept the reservation terms and privacy policy.');
      return;
    }

    setErrorMsg('');
    setStep('thanks');
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
      onClick={handleClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        {step === 'form' ? (
          <>
            <div className="modal-panel__header">
              <span className="modal-badge">RESERVATION REQUEST</span>
              <button
                type="button"
                className="modal-close"
                onClick={handleClose}
                aria-label="Close form"
              >
                ✕
              </button>
            </div>

            <div className="modal-panel__body">
              <h3 id="reserve-modal-title" className="modal-title">
                Reserve your VOID V2
              </h3>
              <p className="modal-desc">
                Complete your details to register your priority launch request with no immediate charge.
              </p>
            </div>

            {/* Selected configuration strip */}
            <div className="modal-config-strip">
              <span className="modal-specs__finish">
                <span
                  className="modal-swatch"
                  style={{
                    background: `linear-gradient(135deg, ${colorSpec.chamferHex}, ${colorSpec.chassisHex}, ${colorSpec.steelHex})`,
                  }}
                />
                <span>{finishOption.fullLabel}</span>
              </span>
              <span className="tabular">
                {storage.replace('GB', ' GB').replace('TB', ' TB')}
              </span>
              <strong className="tabular">${price.toLocaleString('en-US')} USD</strong>
            </div>

            <form className="reserve-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="res-name" className="tech-label">
                  FULL NAME
                </label>
                <input
                  id="res-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Alex Mercer"
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="res-email" className="tech-label">
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@domain.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="res-phone" className="tech-label">
                    PHONE
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+1 555 014 8820"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="res-location" className="tech-label">
                  CITY &amp; COUNTRY
                </label>
                <input
                  id="res-location"
                  type="text"
                  required
                  autoComplete="country-name"
                  placeholder="e.g. New York, United States"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                />
              </div>

              <label className="form-checkbox">
                <input
                  type="checkbox"
                  checked={form.acceptTerms}
                  onChange={(e) => setForm((f) => ({ ...f, acceptTerms: e.target.checked }))}
                />
                <span>
                  I accept the reservation terms and conditions and consent to receive launch availability updates.
                </span>
              </label>

              {errorMsg && (
                <p className="form-error" role="alert">
                  {errorMsg}
                </p>
              )}

              <button type="submit" className="btn-solid btn-solid--full">
                Submit reservation request
              </button>
            </form>
          </>
        ) : (
          /* Thank-You Page Modal */
          <div className="thankyou-view">
            <div className="modal-panel__header">
              <span className="modal-badge">REQUEST RECEIVED</span>
              <button
                type="button"
                className="modal-close"
                onClick={handleClose}
                aria-label="Close confirmation"
              >
                ✕
              </button>
            </div>

            <div className="thankyou-emblem">
              <VoidLogoMark size={44} />
            </div>

            <div className="modal-panel__body thankyou-copy">
              <h3 id="reserve-modal-title" className="modal-title">
                Thank you, {form.fullName.trim().split(' ')[0]}.
              </h3>
              <p className="modal-desc">
                We have registered your priority request for VOID V2 and sent a confirmation summary to{' '}
                <strong>{form.email.trim()}</strong>.
              </p>
            </div>

            <dl className="modal-specs">
              <div className="modal-specs__row">
                <dt>REFERENCE</dt>
                <dd className="tabular">{reservationCode}</dd>
              </div>
              <div className="modal-specs__row">
                <dt>FINISH</dt>
                <dd className="modal-specs__finish">
                  <span
                    className="modal-swatch"
                    style={{
                      background: `linear-gradient(135deg, ${colorSpec.chamferHex}, ${colorSpec.chassisHex}, ${colorSpec.steelHex})`,
                    }}
                  />
                  <span>{finishOption.fullLabel}</span>
                </dd>
              </div>
              <div className="modal-specs__row">
                <dt>STORAGE</dt>
                <dd className="tabular">{storage.replace('GB', ' GB').replace('TB', ' TB')}</dd>
              </div>
              <div className="modal-specs__row">
                <dt>DESTINATION</dt>
                <dd>{form.location.trim()}</dd>
              </div>
              <div className="modal-specs__row modal-specs__row--total">
                <dt>ESTIMATED PRICE</dt>
                <dd className="modal-specs__price tabular">
                  ${price.toLocaleString('en-US')} USD
                </dd>
              </div>
            </dl>

            <button
              type="button"
              className="btn-solid btn-solid--full"
              onClick={handleClose}
            >
              Back to exploring VOID V2
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
