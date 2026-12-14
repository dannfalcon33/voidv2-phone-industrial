# VOID V2 — Industrial Series (Interactive 3D Launch Experience)

![VOID V2 — Hero Section](./screenshot.png)

Experiencia web interactiva de lanzamiento para el smartphone **VOID V2**, construida con **React 19, TypeScript, Three.js, React Three Fiber y GSAP ScrollTrigger**.

El modelo 3D del dispositivo, sus texturas, sus materiales PBR y el entorno HDRI de estudio fotográfico se generan **100% de forma procedural por código** (sin archivos externos `.glb`/`.gltf`), orquestados por una única coreografía cinematográfica sincronizada con el scroll.

---

## Características principales

- **Modelo 3D procedural de alta precisión**: chasis unibody en aluminio cepillado con biseles CNC, marco perimetral con muescas industriales, isla elevada con 4 lentes ópticas multi-elemento, difusor Quad-LED Fresnel, 9 tornillos Torx T2, emblema **V** biselado en cromo espejo, pantalla frontal OLED con Always-On Display, botón lateral moleteado, bandas de antena, puerto USB-C, altavoz de 5 orificios y bandeja SIM.
- **Coreografía cinematográfica de 6 actos con avance de 1 scroll**: cada acto ocupa `100svh` y sincroniza cámara, rotación del teléfono, iluminación de estudio, exposición `ACESFilmic`, rotación del HDRI y atmósfera de fondo.
- **4 acabados metálicos reales en tiempo real**: **Plata Titanio** (`TI-01`), **Obsidiana** (`OB-02`), **Azul Cobalto** (`CB-03`) y **Oro Champán** (`AU-04`), con actualización instantánea de materiales, textura trasera y tinte ambiental del estudio.
- **Configurador de estudio interactivo**: rotación horizontal 360° arrastrando directamente sobre el escenario (`touch-action: pan-y` para no bloquear el scroll vertical), selector de almacenamiento (`256 GB`, `512 GB`, `1 TB`), cálculo de precio en vivo y modal de reserva cargado bajo demanda (*lazy-loaded*).
- **Rendimiento y accesibilidad**: cero re-renders de React durante el scroll, code-splitting por vendor en Vite (`index.js` ~67 kB / ~21 kB gzip), limpieza estricta para `React.StrictMode` y soporte completo para `prefers-reduced-motion`.

---

## Stack tecnológico

| Tecnología | Rol en el proyecto |
| --- | --- |
| **React 19 + TypeScript** | Interfaz declarativa, tipado estricto y manejo limpio del ciclo de vida |
| **Vite 6** | Bundler rápido con `manualChunks` y división automática de CSS/JS |
| **Three.js + React Three Fiber** | Renderizado WebGL PBR en un único `<Canvas>` transparente persistente |
| **GSAP + ScrollTrigger** | Línea de tiempo maestra sincronizada con el scroll (`scrub` + `snap`) y `gsap.matchMedia()` |
| **CSS Tokens + Grid 12 cols** | Sistema fluido con `clamp()`, retícula de 12 columnas y microtransiciones táctiles |

---

## Arquitectura del proyecto

```text
voidhphone-v2/
├── index.html                          # Metadatos SEO, Open Graph, Twitter Cards, JSON-LD y fuentes (Sora + Inter)
├── public/
│   ├── favicon.svg                     # Emblema V vectorial proyectado desde la geometría 3D
│   └── og-preview.png                  # Imagen Open Graph / Twitter Card
├── screenshot.png                      # Captura principal del Hero Section
├── vite.config.ts                      # Configuración Vite + React + manualChunks por vendor
└── src/
    ├── main.tsx                        # Punto de entrada React 19 (StrictMode)
    ├── App.tsx                         # Contenedor raíz, capas de atmósfera, Preloader, Navbar, Canvas y Modal lazy
    ├── data/
    │   └── productConfig.ts            # Capacidades de almacenamiento y precios base
    ├── phone/                          # Núcleo procedural 3D del VOID V2
    │   ├── VoidPhoneModel.ts           # Construcción geométrica completa de todas las caras del teléfono
    │   ├── PhoneMaterials.ts           # Materiales PBR (aluminio cepillado, cromo espejo, panel técnico, cristal, acero) y variantes de color
    │   └── PhoneTextures.ts            # Generación en Canvas2D de mapas Albedo, Normal, Roughness, OLED AOD, Flash y moleteado
    ├── studio/
    │   └── StudioEnvironment.ts        # Generador procedural de entorno HDRI Softbox mediante PMREMGenerator
    ├── animation/                      # Arquitectura modular de coreografía GSAP
    │   ├── choreographyConfig.ts       # Presets responsive (desktop / tablet / mobile), perfiles de luz y tiempos por acto
    │   ├── cameraChoreography.ts       # Movimientos cinematográficos de cámara y lookAtTarget
    │   ├── phoneChoreography.ts        # Posicionamiento, revoluciones 360° y amortiguación de levitación
    │   ├── lightingChoreography.ts     # Transiciones de luces Key / Fill / Rim, exposición y barridos HDRI + intro del Hero
    │   ├── atmosphereChoreography.ts   # Cambios de superficie de fondo y tema claro/oscuro del navbar
    │   └── uiChoreography.ts           # Revelado de textos, estado activo de navegación y avance de 1 scroll por sección
    ├── components/
    │   ├── PhoneExperience.tsx         # Escena R3F, rig de 3 luces, jerarquía de 3 grupos y loop useFrame
    │   ├── LandingSections.tsx         # Narrativa editorial de los 6 actos y configurador interactivo
    │   ├── Navbar.tsx                  # Barra sticky de producto con adaptación automática claro/oscuro
    │   ├── Preloader.tsx               # Pantalla de carga sincronizada con el primer frame WebGL renderizado
    │   ├── ReserveModal.tsx            # Modal de confirmación de reserva (lazy chunk independiente)
    │   └── VoidLogoMark.tsx            # SVG vectorial exacto del emblema V de 11 vértices
    └── styles/
        ├── tokens.css                  # Paleta VOID Industrial Luxury y tokens fluidos con clamp()
        └── landing.css                 # Retícula 12 columnas, 3 patrones de composición y microtransiciones
```

---

## Cómo funciona el proyecto a detalle

### 1. Modelo 3D procedural y materiales PBR (`src/phone/*`)
En lugar de cargar mallas externas pesadas, `createVoidPhoneModel()` construye el **VOID V2** a escala real (`76 × 162 × 8.8 mm` en unidades 1:1 cm) mediante `ExtrudeGeometry`, `LatheGeometry` y `ShapeGeometry`:

- **Chasis y marco perimetral**: extrusión con biseles suaves y mapas procedurales de normal y rugosidad que simulan aluminio 6061-T6 cepillado verticalmente (`PhoneTextures.ts`).
- **Panel trasero técnico**: lienzo Canvas2D de `1024 × 2200` que genera simultáneamente mapa difuso, mapa de normales (derivadas Sobel para los grabados de circuito y la ranura inferior) y mapa de rugosidad (franjas diagonales esmeriladas frente al vidrio satinado).
- **Sistema óptico cuádruple**: 4 conjuntos multi-elemento con aro biselado exterior, aro de acero CNC con normales radiales, cámara óptica oscura, lente interna con recubrimiento antirreflejo y cristal protector exterior transmisivo con iridiscencia.
- **Emblema V en cromo espejo**: trazado exacto de 11 vértices extruido con biselado de alta reflectividad (`MeshPhysicalMaterial` con `clearcoat: 1.0`).
- **Cambio de color sin reconstruir geometría**: `setColorVariant(colorId)` actualiza las tintas metálicas de cada componente y aplica con caché perezosa (*lazy cache*) la textura trasera correspondiente a *Plata*, *Obsidiana*, *Azul* u *Oro Champán*.

### 2. Escena R3F persistente y cero re-renders (`PhoneExperience.tsx`)
El teléfono se instancia una sola vez con `useMemo` y se monta mediante `<primitive object={phone.group} />` dentro de una jerarquía de **3 grupos anidados**:

```text
GsapPhoneStage (controlado por GSAP ScrollTrigger)
 └── InteractiveDragStage (rotación horizontal con damping en el Acto 06)
      └── LevitationStage (levitación sutil continua en useFrame)
           └── phone.group (modelo 3D procedural VOID V2)
```

Esta separación evita conflictos entre el scroll, el arrastre manual y la levitación flotante. Toda animación de cámara, luces, exposición (`gl.toneMappingExposure`) y rotación del entorno HDRI (`scene.environmentRotation.y`) muta referencias de Three.js directamente sin disparar `useState`.

### 3. Narrativa de 6 actos y coreografía de 1 scroll (`src/animation/*`)
Un único `gsap.timeline` vinculado a `#scroll-narrative` coordina cámara, objeto, iluminación y atmósfera a lo largo de 6 actos de `100svh`:

1. **Act 01 — THE REVEAL (`#08090B`)**: presentación editorial en Obsidiana con apertura escalonada (silueta → luz de contorno → chasis → tipografía y especificaciones).
2. **Act 02 — THE MATERIAL (`#E8E9E7`)**: transición intencional a superficie *Pearl* clara (el navbar se adapta automáticamente a modo claro) con el teléfono en primer plano macro centrado y luz de relleno reducida para mantener volumen metálico.
3. **Act 03 — OPTICAL SYSTEM (`#08090B`)**: acercamiento macro al bloque de 4 cámaras encuadrado a la izquierda con aumento de la luz Rim para perfilar los aros de acero.
4. **Act 04 — SIGNATURE / IDENTITY (`#15171B`)**: plano cerrado silencioso al emblema **V** en Grafito; la exposición desciende dinámicamente a `0.84` y el HDRI barre suavemente el cromo espejo para lograr reflejos contrastados sin sobreexposición.
5. **Act 05 — THE DISPLAY (`#08090B`)**: el teléfono rota suavemente sobre su eje Y (`0 → π/2 → π`) pasando por el perfil lateral hasta revelar la pantalla frontal OLED iluminada directamente por la luz principal.
6. **Act 06 — YOUR VOID (`#0E1014`)**: completa la revolución de 360° hacia el estudio interactivo del configurador, habilitando el arrastre horizontal, la selección de los 4 acabados, almacenamiento y reserva.

En desktop/tablet, `uiChoreography.ts` intercepta un toque de rueda (o `PageDown`/`PageUp`) para avanzar exactamente un acto por scroll con suavizado GSAP, complementado con `ScrollTrigger.snap` en `[0, 0.2, 0.4, 0.6, 0.8, 1]`. En móvil (`< 768px`) se utiliza un preset de cámara alejado y centrado que preserva el scroll táctil nativo.

### 4. Optimizaciones de carga y renderizado
- **Code-splitting en Vite**: `vendor-three`, `vendor-react`, `vendor-gsap` e `index` separados para máximo aprovechamiento de caché.
- **Lazy loading**: `ReserveModal.tsx` se carga dinámicamente solo al pulsar el botón de reserva.
- **GPU eficiente**: `dpr={[1, 1.75]}`, mapa de sombras `1024×1024`, capas de fondo CSS puras sin filtros pesados (`contain: strict`) y liberación de recursos (`envTexture.dispose()`, `mm.revert()`, `ctx.revert()`).

---

## Instalación y ejecución local

Requisitos: **Node.js 18+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Verificación estricta de TypeScript
npx tsc --noEmit

# 4. Compilar para producción
npm run build

# 5. Previsualizar el build de producción
npm run preview
```

Por defecto, el servidor local estará disponible en `http://localhost:5173`.
