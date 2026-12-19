import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent } from 'react';
import { type PhoneColorId } from '../phone/PhoneMaterials';
import { setupUiChoreography } from '../animation/uiChoreography';
import {
  FINISH_OPTIONS,
  getFinishOption,
  STORAGE_PRICES,
  type StorageTier,
} from '../data/productConfig';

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

  const activeFinish = getFinishOption(selectedColor);
  const activePrice = STORAGE_PRICES[selectedStorage];

  // Coordinated UI choreography: 4-step hero opening + ScrollTrigger reveals + active nav state
  useEffect(() => {
    const root = containerRef.current;
    if (!root || !isSceneReady) return;
    return setupUiChoreography(root);
  }, [isSceneReady]);

  // Horizontal-only drag turntable in Configurator (native vertical scrolling untouched)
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
          HERO — Editorial Composition · Obsidian #08090B
          Unified Left Column (cols 1-5) | Dominant 3D Phone (cols 6-12)
      =================================================================== */}
      <section id="section-hero" className="act act--editorial act--hero">
        <div className="editorial-grid act-hero__grid">
          <div className="act-hero__copy">
            <h1 className="hero-display hero-reveal-title">VOID V2</h1>

            <p className="hero-kicker hero-reveal-kicker">
              ENGINEERED BEYOND ORDINARY.
            </p>

            <p className="lead-copy hero-reveal-body">
              Precision in every surface. Purpose in every detail.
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
          THE MATERIAL — Macro Product Composition · Pearl #E8E9E7
          Centered Monumental 3D Phone | Peripheral Top-Left & Bottom-Right Specs
      =================================================================== */}
      <section id="section-chassis" className="act act--macro act--material">
        <div className="editorial-grid act-material__grid">
          <div className="act-material__top-left reveal-group">
            <span className="tech-label reveal-item">MATERIAL · 6061-T6</span>
            <h2 className="section-headline reveal-item">
              BUILT FROM MATTER.
            </h2>
            <p className="lead-copy reveal-item">
              Precision-machined aluminum. Clean edges, continuous chamfers, and nine exposed Torx T2 fasteners integrated directly into the chassis.
            </p>
          </div>

          <aside className="act-material__bottom-right reveal-group" aria-label="Chassis specifications">
            <div className="callout-row reveal-item">
              <span className="tech-label">CHASSIS</span>
              <span className="spec-value">CNC Brushed Aluminum</span>
            </div>
            <div className="callout-row reveal-item">
              <span className="tech-label">FASTENING</span>
              <span className="spec-value tabular">9 × Steel Torx T2</span>
            </div>
            <div className="callout-row reveal-item">
              <span className="tech-label">PROFILE</span>
              <span className="spec-value tabular">8.8 mm · Flat geometry</span>
            </div>
            <div className="callout-row reveal-item">
              <span className="tech-label">SURFACE</span>
              <span className="spec-value">Linear anodized brush</span>
            </div>
          </aside>
        </div>
      </section>

      {/* ===================================================================
          OPTICAL SYSTEM — Macro Product Composition · Obsidian #08090B
          Extreme Macro Camera Island in LEFT 58% | Technical Callouts in RIGHT
      =================================================================== */}
      <section id="section-optics" className="act act--macro act--optics">
        <div className="editorial-grid">
          <div className="act-optics__panel reveal-group">
            <span className="tech-label reveal-item">OPTICAL SYSTEM</span>
            <h2 className="section-headline reveal-item">
              OPTICS WITHOUT COMPROMISE.
            </h2>
            <p className="lead-copy reveal-item">
              Every detail has a purpose. An elevated metallic island houses four optical crystal lenses, CNC stainless steel rings, and a central Quad-LED diffuser.
            </p>

            <div className="tech-table reveal-item">
              <div className="tech-table__row">
                <span className="tech-label">ARCHITECTURE</span>
                <span className="spec-value">Symmetric 2×2 quad matrix</span>
              </div>
              <div className="tech-table__row">
                <span className="tech-label">LENSES</span>
                <span className="spec-value">High-clarity optical crystal</span>
              </div>
              <div className="tech-table__row">
                <span className="tech-label">COATING</span>
                <span className="spec-value">Multi-layer anti-reflective</span>
              </div>
              <div className="tech-table__row">
                <span className="tech-label">PROTECTIVE RINGS</span>
                <span className="spec-value">CNC-machined stainless steel</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SIGNATURE / IDENTITY — Quiet Editorial · Graphite #15171B
          Restrained Copy Lower-Left | Mirror-Chrome V Emblem Center-Right
      =================================================================== */}
      <section id="section-identity" className="act act--editorial act--identity">
        <div className="editorial-grid act-identity__grid">
          <div className="act-identity__copy reveal-group">
            <span className="tech-label reveal-item">SIGNATURE</span>
            <h2 className="section-headline reveal-item">
              IDENTITY IN EVERY DETAIL.
            </h2>
            <p className="lead-copy reveal-item">
              The mirror-chrome V emblem rests in quiet contrast over the micro-engraved technical back panel.
            </p>
            <div className="identity-meta reveal-item">
              <span>EMBLEM · MIRROR-POLISHED CHROME STEEL</span>
              <span>PANEL · MICRO-ENGRAVED SATIN GLASS</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          THE DISPLAY — Macro Product Composition · Obsidian #08090B
          Front OLED Phone Left/Center | Editorial Numbers Right (cols 8-12)
      =================================================================== */}
      <section id="section-display" className="act act--macro act--display">
        <div className="editorial-grid">
          <div className="act-display__panel reveal-group">
            <span className="tech-label reveal-item">THE DISPLAY</span>
            <h2 className="section-headline reveal-item">
              PURE VISUAL PRECISION.
            </h2>
            <p className="lead-copy reveal-item">
              A seamless rotation reveals a symmetric flat front dominated by the OLED display and integrated Always-On mode.
            </p>

            <div className="display-readouts reveal-item">
              <div className="display-readout">
                <span className="display-readout__figure">LTPO OLED</span>
                <span className="tech-label">FLAT FRONT DISPLAY · ALWAYS-ON</span>
              </div>
              <div className="display-readout">
                <span className="display-readout__figure tabular">120 Hz</span>
                <span className="tech-label">ADAPTIVE REFRESH RATE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          YOUR VOID — Product Studio Composition
          Left (cols 1-7): Clean 3D Interactive Drag Stage |
          Right (cols 8-12): Glassmorphic Industrial Configurator Console
      =================================================================== */}
      <section
        id="section-configurator"
        className={`act act--studio act--configurator ${isConsoleCollapsed ? 'act--console-collapsed' : ''}`}
      >
        <div className="editorial-grid act-studio__grid">
          {/* Clean Interactive Horizontal Drag Stage (3D phone only) */}
          <div
            ref={dragZoneRef}
            className="studio-turntable"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            aria-label="Interactive 3D stage: drag horizontally to rotate VOID V2"
          />

          {/* Glassmorphic Industrial Studio Configurator */}
          <div className={`studio-console reveal-group ${isConsoleCollapsed ? 'studio-console--collapsed' : ''}`}>
            {/* Responsive Retract/Expand Drawer Header (visible on tablet/mobile) */}
            <div className="console-drawer-bar">
              <div className="console-drawer-bar__summary">
                {isConsoleCollapsed ? (
                  <>
                    <div className="drawer-quick-swatches" role="radiogroup" aria-label="Quick finish switch">
                      {FINISH_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selectedColor === opt.id}
                          aria-label={opt.fullLabel}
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
                  <span className="tech-label">CUSTOMIZE · VOID V2</span>
                )}
              </div>

              <button
                type="button"
                className="console-drawer-toggle"
                aria-expanded={!isConsoleCollapsed}
                aria-controls="configurator-body"
                onClick={() => setIsConsoleCollapsed((prev) => !prev)}
              >
                <span>{isConsoleCollapsed ? 'Customize' : 'View phone'}</span>
                <span className="console-drawer-toggle__icon" aria-hidden="true">
                  {isConsoleCollapsed ? '▴' : '▾'}
                </span>
              </button>
            </div>

            <div id="configurator-body" className="console-collapsible-body">
              <div className="console-collapsible-inner">
                <div className="studio-console__head reveal-item">
                  <span className="tech-label">YOUR VOID</span>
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
                    <span className="tech-label">FINISH</span>
                    <span className="console-active-label">{activeFinish.fullLabel}</span>
                  </div>

                  <div className="finish-selector" role="radiogroup" aria-label="VOID V2 Finish">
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
                            <span>{opt.toneLabel}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Storage Selector */}
                <div className="console-section reveal-item">
                  <div className="console-section__meta">
                    <span className="tech-label">STORAGE</span>
                    <span className="console-active-label tabular">
                      {selectedStorage.replace('GB', ' GB').replace('TB', ' TB')}
                    </span>
                  </div>

                  <div className="storage-selector" role="radiogroup" aria-label="Storage capacity">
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
                    <span className="tech-label">STRUCTURE</span>
                    <span className="spec-value">{activeFinish.frameMaterial}</span>
                  </div>
                  <div className="console-summary__row">
                    <span className="tech-label">V EMBLEM</span>
                    <span className="spec-value">{activeFinish.emblemMaterial}</span>
                  </div>
                </div>

                <div className="console-cta reveal-item">
                  <button
                    type="button"
                    className="btn-solid btn-solid--full"
                    onClick={onOpenReserve}
                  >
                    Reserve VOID V2 — ${activePrice.toLocaleString('en-US')} USD
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
