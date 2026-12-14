import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { type PhoneColorId } from './phone/PhoneMaterials';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { PhoneExperience } from './components/PhoneExperience';
import { LandingSections } from './components/LandingSections';
import { type StorageTier } from './data/productConfig';

const ReserveModal = lazy(() =>
  import('./components/ReserveModal').then((m) => ({ default: m.ReserveModal }))
);

export function App() {
  const [selectedColor, setSelectedColor] = useState<PhoneColorId>('silver');
  const [selectedStorage, setSelectedStorage] = useState<StorageTier>('512GB');
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);

  // Mutable refs for zero-rerender 3D drag and future video-scroll crossfade
  const dragRotYTargetRef = useRef(0);
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  return (
    <div
      className="app-shell"
      data-finish={selectedColor}
      data-modal-open={isReserveOpen ? 'true' : 'false'}
    >
      {/* Lightweight Multi-Layer Depth Atmosphere behind transparent R3F Canvas */}
      <div id="atmosphere-bg" className="atmosphere-bg" aria-hidden="true">
        <div className="atmosphere-depth-mid" />
        <div id="hero-halo" className="hero-halo" />
        <div id="configurator-tint" className="configurator-tint" />
        <div className="atmosphere-vignette" />
      </div>

      {/* Minimalist Preloader */}
      <Preloader isReady={isSceneReady} />

      {/* Sticky Product Launch Bar */}
      <Navbar />

      {/* Layer 1: Transparent Fixed R3F Canvas */}
      <PhoneExperience
        selectedColor={selectedColor}
        dragRotYTargetRef={dragRotYTargetRef}
        canvasWrapperRef={canvasWrapperRef}
        onSceneReady={handleSceneReady}
      />

      {/* Layer 2: 12-Column Scrollable 6-Act Narrative & Studio Configurator */}
      <LandingSections
        selectedColor={selectedColor}
        selectedStorage={selectedStorage}
        isSceneReady={isSceneReady}
        dragRotYTargetRef={dragRotYTargetRef}
        onSelectColor={setSelectedColor}
        onSelectStorage={setSelectedStorage}
        onOpenReserve={() => setIsReserveOpen(true)}
      />

      {/* Lazy-loaded Reservation Confirmation Modal */}
      {isReserveOpen && (
        <Suspense fallback={null}>
          <ReserveModal
            isOpen={isReserveOpen}
            colorId={selectedColor}
            storage={selectedStorage}
            onClose={() => setIsReserveOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
