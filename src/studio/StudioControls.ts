import {
  type BackdropMode,
  type CameraViewId,
  type LightingPresetId,
  type LightingState,
  type StudioScene,
} from './StudioScene';
import { type PhoneColorId, type PhoneColorSpec } from '../phone/PhoneMaterials';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element #${id}`);
  return el as T;
}

export class StudioControls {
  private readonly studio: StudioScene;
  private readonly zoomSlider: HTMLInputElement;
  private readonly zoomReadout: HTMLElement;

  // Lighting sliders & readouts
  private readonly sliders: Record<
    keyof LightingState,
    { input: HTMLInputElement; readout: HTMLElement; format: (v: number) => string }
  >;

  private autoRotate = false;
  private aodEnabled = true;
  private panelOpen = true;

  constructor(studio: StudioScene) {
    this.studio = studio;
    this.zoomSlider = byId<HTMLInputElement>('slider-zoom');
    this.zoomReadout = byId<HTMLElement>('zoom-readout');

    this.sliders = {
      envIntensity: {
        input: byId<HTMLInputElement>('ctrl-env-intensity'),
        readout: byId<HTMLElement>('val-env-intensity'),
        format: (v) => v.toFixed(2),
      },
      exposure: {
        input: byId<HTMLInputElement>('ctrl-exposure'),
        readout: byId<HTMLElement>('val-exposure'),
        format: (v) => v.toFixed(2),
      },
      keyIntensity: {
        input: byId<HTMLInputElement>('ctrl-key-intensity'),
        readout: byId<HTMLElement>('val-key-intensity'),
        format: (v) => v.toFixed(2),
      },
      keyAngle: {
        input: byId<HTMLInputElement>('ctrl-key-angle'),
        readout: byId<HTMLElement>('val-key-angle'),
        format: (v) => `${Math.round(v)}°`,
      },
      keyElevation: {
        input: byId<HTMLInputElement>('ctrl-key-elevation'),
        readout: byId<HTMLElement>('val-key-elevation'),
        format: (v) => `${Math.round(v)}°`,
      },
      fillIntensity: {
        input: byId<HTMLInputElement>('ctrl-fill-intensity'),
        readout: byId<HTMLElement>('val-fill-intensity'),
        format: (v) => v.toFixed(2),
      },
      rimIntensity: {
        input: byId<HTMLInputElement>('ctrl-rim-intensity'),
        readout: byId<HTMLElement>('val-rim-intensity'),
        format: (v) => v.toFixed(2),
      },
      colorTemp: {
        input: byId<HTMLInputElement>('ctrl-temp'),
        readout: byId<HTMLElement>('val-temp'),
        format: (v) => `${Math.round(v)}K`,
      },
      envRotationDeg: {
        input: byId<HTMLInputElement>('ctrl-env-rot'),
        readout: byId<HTMLElement>('val-env-rot'),
        format: (v) => `${Math.round(v)}°`,
      },
      focalLengthMm: {
        input: byId<HTMLInputElement>('ctrl-fov'),
        readout: byId<HTMLElement>('val-fov'),
        format: (v) => `${Math.round(v)}mm`,
      },
    };

    this.bindHeaderActions();
    this.bindPhoneColors();
    this.bindCameraPresets();
    this.bindZoomControls();
    this.bindBackdropPresets();
    this.bindLightingPresets();
    this.bindLightingSliders();
    this.syncSlidersFromState(studio.lightingState);
  }

  public updateZoomReadout(zoom: number): void {
    this.zoomSlider.value = zoom.toFixed(2);
    this.zoomReadout.textContent = `${zoom.toFixed(2)}×`;
  }

  private syncSlidersFromState(state: LightingState): void {
    (Object.keys(this.sliders) as Array<keyof LightingState>).forEach((key) => {
      const cfg = this.sliders[key];
      const val = state[key];
      cfg.input.value = String(val);
      cfg.readout.textContent = cfg.format(val);
    });
  }

  private bindHeaderActions(): void {
    const btnRotate = byId<HTMLButtonElement>('btn-autorotate');
    btnRotate.addEventListener('click', () => {
      this.autoRotate = !this.autoRotate;
      this.studio.setAutoRotate(this.autoRotate);
      btnRotate.classList.toggle('active', this.autoRotate);
    });

    const btnAod = byId<HTMLButtonElement>('btn-aod');
    btnAod.addEventListener('click', () => {
      this.aodEnabled = !this.aodEnabled;
      this.studio.setAodEnabled(this.aodEnabled);
      btnAod.classList.toggle('active', this.aodEnabled);
    });

    const btnCapture = byId<HTMLButtonElement>('btn-capture');
    btnCapture.addEventListener('click', () => {
      const dataUrl = this.studio.capturePhotoDataUrl();
      const link = document.createElement('a');
      link.download = `void-v2-studio-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    });

    const panel = byId<HTMLElement>('studio-panel');
    const btnToggle = byId<HTMLButtonElement>('btn-toggle-panel');
    btnToggle.addEventListener('click', () => {
      this.panelOpen = !this.panelOpen;
      panel.classList.toggle('collapsed', !this.panelOpen);
      btnToggle.classList.toggle('active', this.panelOpen);
    });
  }

  private bindPhoneColors(): void {
    const colorButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-color]')
    );
    const colorNameEl = byId<HTMLElement>('val-color-name');
    const swatchChassis = byId<HTMLElement>('pbr-swatch-chassis');
    const swatchLogo = byId<HTMLElement>('pbr-swatch-logo');
    const swatchPanel = byId<HTMLElement>('pbr-swatch-panel');
    const swatchSteel = byId<HTMLElement>('pbr-swatch-steel');
    const metaChassis = byId<HTMLElement>('pbr-meta-chassis');
    const metaLogo = byId<HTMLElement>('pbr-meta-logo');
    const metaPanel = byId<HTMLElement>('pbr-meta-panel');
    const metaSteel = byId<HTMLElement>('pbr-meta-steel');

    const updateSpecDisplay = (spec: PhoneColorSpec) => {
      colorNameEl.textContent = spec.label;
      swatchChassis.style.background = `linear-gradient(135deg, ${spec.chamferHex}, ${spec.chassisHex}, ${spec.steelHex})`;
      swatchLogo.style.background = `linear-gradient(135deg, #ffffff, ${spec.logoVHex}, ${spec.steelHex})`;
      swatchPanel.style.background = `linear-gradient(135deg, ${spec.chamferHex}, ${spec.backPanelHex})`;
      swatchSteel.style.background = `linear-gradient(135deg, ${spec.chassisHex}, ${spec.steelHex})`;

      metaChassis.textContent = `${spec.chassisHex} · M 0.90 · R 0.28 · Normal+Rough`;
      metaLogo.textContent = `${spec.logoVHex} · M 1.00 · R 0.05 · CC 1.0`;
      metaPanel.textContent = `${spec.backPanelHex} · M 0.35 · R 0.18 · CC 0.9 · IOR 1.5`;
      metaSteel.textContent = `${spec.steelHex} · M 0.95 · R 0.20`;
    };

    colorButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const colorId = btn.dataset.color as PhoneColorId | undefined;
        if (!colorId) return;
        colorButtons.forEach((b) =>
          b.classList.toggle('active', b.dataset.color === colorId)
        );
        const spec = this.studio.setPhoneColor(colorId);
        updateSpecDisplay(spec);
      });
    });
  }

  private bindCameraPresets(): void {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view as CameraViewId | undefined;
        if (!view) return;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        this.studio.setCameraPreset(view);
      });
    });
  }

  private bindZoomControls(): void {
    this.zoomSlider.addEventListener('input', () => {
      const val = parseFloat(this.zoomSlider.value);
      this.studio.setZoom(val);
      this.zoomReadout.textContent = `${val.toFixed(2)}×`;
    });

    byId<HTMLButtonElement>('btn-zoom-in').addEventListener('click', () => {
      const next = this.studio.stepZoom(0.2);
      this.updateZoomReadout(next);
    });

    byId<HTMLButtonElement>('btn-zoom-out').addEventListener('click', () => {
      const next = this.studio.stepZoom(-0.2);
      this.updateZoomReadout(next);
    });

    byId<HTMLButtonElement>('btn-zoom-reset').addEventListener('click', () => {
      this.studio.setCameraPreset('back');
      document.querySelectorAll<HTMLButtonElement>('.preset-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.view === 'back');
      });
      this.updateZoomReadout(1.0);
    });
  }

  private bindBackdropPresets(): void {
    const container = byId<HTMLElement>('backdrop-presets');
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('.seg-btn'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.backdrop as BackdropMode | undefined;
        if (!mode) return;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        document.body.dataset.backdrop = mode;
        this.studio.setBackdrop(mode);
      });
    });
  }

  private bindLightingPresets(): void {
    const container = byId<HTMLElement>('lighting-presets');
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('.seg-btn'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.light as LightingPresetId | undefined;
        if (!preset) return;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        const nextState = this.studio.applyLightingPreset(preset);
        this.syncSlidersFromState(nextState);
      });
    });
  }

  private bindLightingSliders(): void {
    const clearPresetActive = () => {
      const container = byId<HTMLElement>('lighting-presets');
      container.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    };

    (Object.keys(this.sliders) as Array<keyof LightingState>).forEach((key) => {
      const cfg = this.sliders[key];
      cfg.input.addEventListener('input', () => {
        const val = parseFloat(cfg.input.value);
        cfg.readout.textContent = cfg.format(val);
        this.studio.applyLightingState({ [key]: val });
        if (key !== 'focalLengthMm') {
          clearPresetActive();
        }
      });
    });
  }
}
