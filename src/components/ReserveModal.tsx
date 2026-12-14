import { useEffect, useMemo } from 'react';
import { PHONE_COLOR_SPECS, type PhoneColorId } from '../phone/PhoneMaterials';
import { STORAGE_PRICES, type StorageTier } from '../data/productConfig';

interface ReserveModalProps {
  isOpen: boolean;
  colorId: PhoneColorId;
  storage: StorageTier;
  onClose: () => void;
}

export function ReserveModal({
  isOpen,
  colorId,
  storage,
  onClose,
}: ReserveModalProps) {
  const colorSpec = PHONE_COLOR_SPECS[colorId];
  const price = STORAGE_PRICES[storage];

  const reservationCode = useMemo(() => {
    const hash =
      ((colorId.charCodeAt(0) * 131 + storage.charCodeAt(0) * 37 + 409) % 9000) +
      1000;
    return `VD2-${hash}`;
  }, [colorId, storage]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-panel__header">
          <span className="modal-badge">ASIGNACIÓN CONFIRMADA</span>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Cerrar ventana"
          >
            ✕
          </button>
        </div>

        <div className="modal-panel__body">
          <h3 id="reserve-modal-title" className="modal-title">
            VOID V2 reservado.
          </h3>
          <p className="modal-desc">
            Tu configuración ha quedado registrada en la Serie Industrial 001. Recibirás confirmación directa para completar el envío.
          </p>
        </div>

        <dl className="modal-specs">
          <div className="modal-specs__row">
            <dt>ACABADO</dt>
            <dd className="modal-specs__finish">
              <span
                className="modal-swatch"
                style={{
                  background: `linear-gradient(135deg, ${colorSpec.chamferHex}, ${colorSpec.chassisHex}, ${colorSpec.steelHex})`,
                }}
              />
              <span>{colorSpec.label}</span>
            </dd>
          </div>
          <div className="modal-specs__row">
            <dt>ALMACENAMIENTO</dt>
            <dd className="tabular">{storage.replace('GB', ' GB').replace('TB', ' TB')}</dd>
          </div>
          <div className="modal-specs__row">
            <dt>REFERENCIA</dt>
            <dd className="tabular">{reservationCode}</dd>
          </div>
          <div className="modal-specs__row modal-specs__row--total">
            <dt>PRECIO ESTIMADO</dt>
            <dd className="modal-specs__price tabular">
              ${price.toLocaleString('en-US')} USD
            </dd>
          </div>
        </dl>

        <button
          type="button"
          className="btn-solid btn-solid--full"
          onClick={onClose}
        >
          Volver al estudio
        </button>
      </div>
    </div>
  );
}
