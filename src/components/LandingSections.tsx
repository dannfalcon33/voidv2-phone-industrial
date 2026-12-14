import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent } from 'react';
import { PHONE_COLOR_SPECS, type PhoneColorId } from '../phone/PhoneMaterials';
import { setupUiChoreography } from '../animation/uiChoreography';
import { STORAGE_PRICES, type StorageTier } from '../data/productConfig';

const FINISH_OPTIONS: Array<{
  id: PhoneColorId;
  shortLabel: string;
  code: string;
  frameMaterial: string;
  emblemMaterial: string;
  gradient: string;
}> = [
  {
    id: 'silver',
    shortLabel: 'Plata',
    code: 'TI-01',
    frameMaterial: 'Aluminio 6061-T6 cepillado',
    emblemMaterial: 'Acero cromo espejo',
    gradient: 'linear-gradient(135deg, #f3f5f8 0%, #c8ccd0 52%, #8e949b 100%)',
  },
  {
    id: 'black',
    shortLabel: 'Obsidiana',
    code: 'OB-02',
    frameMaterial: 'Aluminio anodizado grafito',
    emblemMaterial: 'Cromo PVD oscuro',
    gradient: 'linear-gradient(135deg, #525861 0%, #2b2e33 52%, #121418 100%)',
  },
  {
    id: 'blue',
    shortLabel: 'Azul',
    code: 'CB-03',
    frameMaterial: 'Aluminio anodizado cobalto',
    emblemMaterial: 'Cromo azul acero',
    gradient: 'linear-gradient(135deg, #74a6d8 0%, #3a6b9c 52%, #1d3d61 100%)',
  },
  {
    id: 'gold',
    shortLabel: 'Oro Champán',
    code: 'AU-04',
    frameMaterial: 'Aluminio champán satinado',
    emblemMaterial: 'Cromo dorado pulido',
    gradient: 'linear-gradient(135deg, #f5e7c4 0%, #d4be92 52%, #988255 100%)',
  },
];

const STORAGE_OPTIONS: StorageTier[] = ['256GB', '512GB', '1TB'];

interface LandingSectionsProps {
  selectedColor: PhoneColorId;
  selectedStorage: StorageTier;
  isSceneReady: boolean;
  dragRotYTargetRef: MutableRefObject<number>;
  onSelectColor: (colorId: PhoneColorId) => void;
  onSelectStorage: (tier: StorageTier) => void;
  onOpenReserve: () => void;
}

export function LandingSections({
  selectedColor,
  selectedStorage,
  isSceneReady,
  dragRotYTargetRef,
  onSelectColor,
  onSelectStorage,
  onOpenReserve,
}: LandingSectionsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const dragZoneRef = useRef<HTMLDivElement>(null);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);

  const activeSpec = PHONE_COLOR_SPECS[selectedColor];
  const activeFinish = FINISH_OPTIONS.find((opt) => opt.id === selectedColor) ?? FINISH_OPTIONS[0];
  const activePrice = STORAGE_PRICES[selectedStorage];

  // Coordinated UI choreography: hero entrance + ScrollTrigger reveals + active nav state
  useEffect(() => {
    const root = containerRef.current;
    if (!root || !isSceneReady) return;
    return setupUiChoreography(root);
  }, [isSceneReady]);

  // Horizontal-only drag turntable in Act 06 (native vertical scrolling untouched)
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragZoneRef.current?.classList.add('is-dragging');
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    dragRotYTargetRef.current += dx * 0.009;
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragZoneRef.current?.classList.remove('is-dragging');
  };

  return (
    <main id="scroll-narrative" ref={containerRef} className="narrative">
      {/* ===================================================================
          ACT 01 — THE REVEAL (Editorial Composition · Obsidian #08090B)
          Unified Left Column (cols 1-5) | Dominant 3D Phone (cols 6-12)
      =================================================================== */}
      <section id="section-hero" className="act act--editorial act--hero">
        <div className="editorial-grid act-hero__grid">
          <div className="act-hero__copy">
            <div className="meta-line hero-reveal-meta">
              <span className="meta-dot" />
              <span className="tech-label">VOID / INDUSTRIAL SERIES</span>
              <span className="meta-divider">/</span>
              <span className="tech-label">PRODUCT 001</span>
            </div>

            <h1 className="hero-display hero-reveal-title">VOID V2</h1>

            <p className="hero-kicker hero-reveal-title">
              ENGINEERED BEYOND ORDINARY.
            </p>

            <p className="lead-copy hero-reveal-body">
              Precisión en cada superficie. Propósito en cada detalle.
            </p>

            <div className="hero-actions hero-reveal-cta">
              <a href="#section-chassis" className="btn-solid">
                Discover VOID V2
              </a>
              <a href="#section-configurator" className="btn-link">
                Explore specifications <span className="btn-link__arrow" aria-hidden="true">→</span>
              </a>
            </div>

            <div className="act-hero__footer hero-reveal-meta">
              <div className="meta-datum">
                <span className="tech-label">MATERIAL</span>
                <span className="spec-value">6061-T6 Brushed Aluminum</span>
              </div>
              <div className="meta-datum">
                <span className="tech-label">DESIGN</span>
                <span className="spec-value">CNC Machined · 9× Torx T2</span>
              </div>
              <div className="meta-datum">
                <span className="tech-label">DIMENSIONS</span>
                <span className="spec-value tabular">76 × 162 × 8.8 mm</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          ACT 02 — THE MATERIAL (Macro Product Composition · Pearl #E8E9E7)
          Centered Monumental 3D Phone | Peripheral Top-Left & Bottom-Right Specs
      =================================================================== */}
      <section id="section-chassis" className="act act--macro act--material">
        <div className="editorial-grid act-material__grid">
          <div className="act-material__top-left reveal-group">
            <span className="tech-label reveal-item">ACT 02 / MATERIAL · 6061-T6</span>
            <h2 className="section-headline reveal-item">
              BUILT FROM MATTER.
            </h2>
            <p className="lead-copy reveal-item">
              Aluminio mecanizado de precisión. Aristas limpias, biselado continuo y nueve tornillos Torx T2 visibles integrados al chasis.
            </p>
          </div>

          <aside className="act-material__bottom-right reveal-group" aria-label="Especificaciones del chasis">
            <div className="callout-row reveal-item">
              <span className="tech-label">CHASIS</span>
              <span className="spec-value">Aluminio Cepillado · CNC</span>
            </div>
            <div className="callout-row reveal-item">
              <span className="tech-label">FIJACIÓN</span>
              <span className="spec-value tabular">9 × Torx T2 Acero</span>
            </div>
            <div className="callout-row reveal-item">
              <span className="tech-label">PERFIL</span>
              <span className="spec-value tabular">8.8 mm · Geometría plana</span>
            </div>
            <div className="callout-row reveal-item">
              <span className="tech-label">SUPERFICIE</span>
              <span className="spec-value">Cepillado lineal anodizado</span>
            </div>
          </aside>
        </div>
      </section>

      {/* ===================================================================
          ACT 03 — OPTICAL SYSTEM (Macro Product Composition · Obsidian #08090B)
          Extreme Macro Camera Island in LEFT 58% | Technical Callouts in RIGHT
      =================================================================== */}
      <section id="section-optics" className="act act--macro act--optics">
        <div className="editorial-grid">
          <div className="act-optics__panel reveal-group">
            <span className="tech-label reveal-item">ACT 03 / OPTICAL SYSTEM</span>
            <h2 className="section-headline reveal-item">
              OPTICS WITHOUT COMPROMISE.
            </h2>
            <p className="lead-copy reveal-item">
              Cada detalle tiene un propósito. Isla metálica elevada con cuatro lentes de cristal óptico, aros de acero mecanizado y difusor Quad-LED central.
            </p>

            <div className="tech-table reveal-item">
              <div className="tech-table__row">
                <span className="tech-label">ARQUITECTURA</span>
                <span className="spec-value">Matriz cuádruple simétrica 2×2</span>
              </div>
              <div className="tech-table__row">
                <span className="tech-label">LENTES</span>
                <span className="spec-value">Cristal óptico de alta transparencia</span>
              </div>
              <div className="tech-table__row">
                <span className="tech-label">TRATAMIENTO</span>
                <span className="spec-value">Recubrimiento antirreflejo multicapa</span>
              </div>
              <div className="tech-table__row">
                <span className="tech-label">AROS DE PROTECCIÓN</span>
                <span className="spec-value">Acero inoxidable mecanizado CNC</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          ACT 04 — SIGNATURE / IDENTITY (Quiet Editorial · Graphite #15171B)
          Restrained Copy Lower-Left | Mirror-Chrome V Emblem Center-Right
      =================================================================== */}
      <section id="section-identity" className="act act--editorial act--identity">
        <div className="editorial-grid act-identity__grid">
          <div className="act-identity__copy reveal-group">
            <span className="tech-label reveal-item">ACT 04 / SIGNATURE</span>
            <h2 className="section-headline reveal-item">
              IDENTITY IN EVERY DETAIL.
            </h2>
            <p className="lead-copy reveal-item">
              El emblema V en cromo espejo contrasta en silencio sobre el panel trasero técnico micrograbado.
            </p>
            <div className="identity-meta reveal-item">
              <span>EMBLEMA · ACERO CROMADO PULIDO A ESPEJO</span>
              <span>PANEL · VIDRIO SATINADO MICROGRABADO</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          ACT 05 — THE DISPLAY (Macro Product Composition · Obsidian #08090B)
          Front OLED Phone Left/Center | Editorial Numbers Right (cols 8-12)
      =================================================================== */}
      <section id="section-display" className="act act--macro act--display">
        <div className="editorial-grid">
          <div className="act-display__panel reveal-group">
            <span className="tech-label reveal-item">ACT 05 / THE DISPLAY</span>
            <h2 className="section-headline reveal-item">
              PURE VISUAL PRECISION.
            </h2>
            <p className="lead-copy reveal-item">
              Un giro limpio revela un frontal simétrico dominado por la pantalla plana OLED y el modo Always-On integrado.
            </p>

            <div className="display-readouts reveal-item">
              <div className="display-readout">
                <span className="display-readout__figure">LTPO OLED</span>
                <span className="tech-label">PANEL FRONTAL PLANO · ALWAYS-ON</span>
              </div>
              <div className="display-readout">
                <span className="display-readout__figure tabular">120 Hz</span>
                <span className="tech-label">TASA DE REFRESCO ADAPTATIVA</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          ACT 06 — YOUR VOID (Product Studio Composition · Studio Stage)
          Left (cols 1-7): Interactive Drag Studio Stage |
          Right (cols 8-12): Industrial Product Configurator Console
          (Retractable on responsive viewports to inspect full 3D phone)
      =================================================================== */}
      <section
        id="section-configurator"
        className={`act act--studio act--configurator ${isConsoleCollapsed ? 'act--console-collapsed' : ''}`}
      >
        <div className="editorial-grid act-studio__grid">
          {/* Interactive Horizontal Drag Stage (preserves vertical page scroll) */}
          <div
            ref={dragZoneRef}
            className="studio-turntable"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            aria-label="Zona interactiva de estudio: arrastra horizontalmente para rotar el VOID V2"
          >
            <div className="studio-turntable__top">
              <span className="tech-label">STUDIO VIEW / 360° HORIZONTAL</span>
              <span className="tech-label tabular">{activeFinish.code} · {activeSpec.label}</span>
            </div>

            <div className="studio-turntable__controls">
              <span className="turntable-hint">Arrastra horizontalmente para girar</span>
              <button
                type="button"
                className="turntable-reset"
                onClick={(e) => {
                  e.stopPropagation();
                  dragRotYTargetRef.current = 0;
                }}
              >
                Restablecer ángulo
              </button>
            </div>
          </div>

          {/* Industrial Product Studio Configurator */}
          <div className={`studio-console reveal-group ${isConsoleCollapsed ? 'studio-console--collapsed' : ''}`}>
            {/* Responsive Retract/Expand Drawer Header (visible on tablet/mobile) */}
            <div className="console-drawer-bar">
              <div className="console-drawer-bar__summary">
                {isConsoleCollapsed ? (
                  <>
                    <div className="drawer-quick-swatches" role="radiogroup" aria-label="Cambio rápido de acabado">
                      {FINISH_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selectedColor === opt.id}
                          aria-label={opt.shortLabel}
                          className={`drawer-mini-swatch ${selectedColor === opt.id ? 'drawer-mini-swatch--active' : ''}`}
                          style={{ background: opt.gradient }}
                          onClick={() => onSelectColor(opt.id)}
                        />
                      ))}
                    </div>
                    <span className="drawer-price tabular">
                      ${activePrice.toLocaleString('en-US')} USD
                    </span>
                  </>
                ) : (
                  <span className="tech-label">PERSONALIZACIÓN · VOID V2</span>
                )}
              </div>

              <button
                type="button"
                className="console-drawer-toggle"
                aria-expanded={!isConsoleCollapsed}
                aria-controls="configurator-body"
                onClick={() => setIsConsoleCollapsed((prev) => !prev)}
              >
                <span>{isConsoleCollapsed ? 'Personalizar' : 'Ver móvil'}</span>
                <span className="console-drawer-toggle__icon" aria-hidden="true">
                  {isConsoleCollapsed ? '▴' : '▾'}
                </span>
              </button>
            </div>

            <div id="configurator-body" className="console-collapsible-body">
              <div className="console-collapsible-inner">
                <div className="studio-console__head reveal-item">
                  <span className="tech-label">ACT 06 / YOUR VOID</span>
                  <div className="console-title-row">
                    <h2 className="console-title">VOID V2</h2>
                    <span className="console-price tabular">
                      ${activePrice.toLocaleString('en-US')} <small>USD</small>
                    </span>
                  </div>
                </div>

                {/* Finish Selector */}
                <div className="console-section reveal-item">
                  <div className="console-section__meta">
                    <span className="tech-label">ACABADO</span>
                    <span className="console-active-label">{activeSpec.label}</span>
                  </div>

                  <div className="finish-selector" role="radiogroup" aria-label="Acabado VOID V2">
                    {FINISH_OPTIONS.map((opt) => {
                      const isActive = selectedColor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          className={`finish-option ${isActive ? 'finish-option--active' : ''}`}
                          onClick={() => onSelectColor(opt.id)}
                        >
                          <span
                            className="finish-option__swatch"
                            style={{ background: opt.gradient }}
                          />
                          <span className="finish-option__text">
                            <strong>{opt.shortLabel}</strong>
                            <span className="tabular">{opt.code}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Storage Selector */}
                <div className="console-section reveal-item">
                  <div className="console-section__meta">
                    <span className="tech-label">ALMACENAMIENTO</span>
                    <span className="console-active-label tabular">
                      {selectedStorage.replace('GB', ' GB').replace('TB', ' TB')}
                    </span>
                  </div>

                  <div className="storage-selector" role="radiogroup" aria-label="Almacenamiento">
                    {STORAGE_OPTIONS.map((tier) => {
                      const isActive = selectedStorage === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          className={`storage-option ${isActive ? 'storage-option--active' : ''}`}
                          onClick={() => onSelectStorage(tier)}
                        >
                          <span className="storage-option__cap tabular">
                            {tier.replace('GB', ' GB').replace('TB', ' TB')}
                          </span>
                          <span className="storage-option__price tabular">
                            ${STORAGE_PRICES[tier].toLocaleString('en-US')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Physical material summary & CTA */}
                <div className="console-summary reveal-item">
                  <div className="console-summary__row">
                    <span className="tech-label">ESTRUCTURA</span>
                    <span className="spec-value">{activeFinish.frameMaterial}</span>
                  </div>
                  <div className="console-summary__row">
                    <span className="tech-label">EMBLEMA V</span>
                    <span className="spec-value">{activeFinish.emblemMaterial}</span>
                  </div>
                </div>

                <div className="console-cta reveal-item">
                  <button
                    type="button"
                    className="btn-solid btn-solid--full"
                    onClick={onOpenReserve}
                  >
                    Reservar VOID V2 — ${activePrice.toLocaleString('en-US')} USD
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="launch-footer">
          <div className="editorial-grid launch-footer__grid">
            <span className="tech-label launch-footer__left">VOID / INDUSTRIAL SERIES · PRODUCT 001</span>
            <span className="tech-label launch-footer__right">© 2026 VOID INDUSTRIAL TECHNOLOGY</span>
          </div>
        </footer>
      </section>
    </main>
  );
}
