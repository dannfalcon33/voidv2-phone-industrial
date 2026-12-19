import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { type PhoneColorId } from './phone/PhoneMaterials';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { PhoneExperience } from './components/PhoneExperience';
import { LandingSections } from './components/LandingSections';
import { Footer } from './components/Footer';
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

  const handleOpenReserve = useCallback(() => {
    setIsReserveOpen(true);
  }, []);

  return (
    <div
      className="app-shell"
      data-finish={selectedColor}
      data-modal-open={isReserveOpen ? 'true' : 'false'}
    >
      {/* Multi-Layer Light & Dark Gradient Depth Atmosphere */}
      <div id="atmosphere-bg" className="atmosphere-bg" aria-hidden="true">
        <div className="atmosphere-depth-mid" />
        <div className="atmosphere-depth-light" />
        <div id="hero-halo" className="hero-halo" />
        <div id="configurator-tint" className="configurator-tint" />
        <div id="hero-light-beam" className="hero-light-beam" />
        <div className="atmosphere-vignette" />
      </div>

      {/* Minimalist Preloader */}
      <Preloader isReady={isSceneReady} />

      {/* Sticky Product Launch Bar */}
      <Navbar onOpenReserve={handleOpenReserve} />

      {/* Sticky 3D Experience Stage: keeps the 3D phone locked 1:1 to Configurator above Footer */}
      <div className="experience-stage">
        <div className="canvas-sticky-track" aria-hidden="true">
          <PhoneExperience
            selectedColor={selectedColor}
            isSceneReady={isSceneReady}
            dragRotYTargetRef={dragRotYTargetRef}
            canvasWrapperRef={canvasWrapperRef}
            onSceneReady={handleSceneReady}
          />
        </div>

        <LandingSections
          selectedColor={selectedColor}
          selectedStorage={selectedStorage}
          isSceneReady={isSceneReady}
          dragRotYTargetRef={dragRotYTargetRef}
          onSelectColor={setSelectedColor}
          onSelectStorage={setSelectedStorage}
          onOpenReserve={handleOpenReserve}
        />
      </div>

      {/* Dedicated Pure-Black Footer Section (3D phone scrolls away above it) */}
      <Footer />

      {/* Lazy-loaded 2-Step Reservation Form & Thank-You Modal */}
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
