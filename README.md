# VOID V2 — Industrial Series

<p align="center">
  <a href="#español">Español</a> &nbsp;·&nbsp;
  <a href="#english">English</a> &nbsp;·&nbsp;
  <a href="#português-brasil">Português (Brasil)</a>
</p>

![VOID V2 — Hero Section](./screenshot.png)

---

<a id="español"></a>
## Español

Experiencia web interactiva de lanzamiento para el smartphone **VOID V2**, construida con **React 19, TypeScript, Three.js, React Three Fiber y GSAP ScrollTrigger**.

El modelo 3D del dispositivo, sus texturas, sus materiales PBR y el entorno HDRI de estudio fotográfico se generan **100% de forma procedural por código** (sin archivos externos `.glb`/`.gltf`), orquestados por una única coreografía cinematográfica sincronizada con el scroll.

### Características principales
- **Modelo 3D procedural de alta precisión**: chasis unibody en aluminio 6061-T6 cepillado con biseles CNC, marco perimetral con muescas industriales, isla elevada con 4 lentes ópticas multi-elemento, difusor Quad-LED Fresnel, 9 tornillos Torx T2, emblema **V** biselado en acero cromo espejo, pantalla frontal OLED con Always-On Display, botón lateral moleteado, bandas de antena, puerto USB-C, altavoz de 5 orificios y bandeja SIM.
- **Coreografía cinematográfica de 6 actos**: cada acto ocupa `100svh` y sincroniza cámara, rotación del teléfono, iluminación de estudio, exposición `ACESFilmic`, rotación del HDRI y atmósfera de fondo. En desktop cuenta con avance de **1 scroll por sección**; en móvil y tablet mantiene scroll libre natural.
- **4 acabados metálicos en tiempo real**: **Plata Titanio** (`TI-01`), **Obsidiana** (`OB-02`), **Azul Cobalto** (`CB-03`) y **Oro Champán** (`AU-04`), actualizando instantáneamente materiales, textura trasera y tinte ambiental del estudio.
- **Configurador de estudio interactivo**: rotación horizontal 360° arrastrando sobre el escenario (`touch-action: pan-y`), selector de almacenamiento (`256 GB`, `512 GB`, `1 TB`), precio en vivo, panel retráctil en responsive para inspeccionar el móvil completo y modal de reserva cargado bajo demanda (*lazy-loaded*).
- **Rendimiento y accesibilidad**: cero re-renders de React durante el scroll, code-splitting por vendor en Vite (`index.js` ~68 kB / ~21 kB gzip), limpieza estricta para `React.StrictMode` y soporte para `prefers-reduced-motion`.

### Stack tecnológico
| Tecnología | Rol en el proyecto |
| --- | --- |
| **React 19 + TypeScript** | Interfaz declarativa, tipado estricto y manejo limpio del ciclo de vida |
| **Vite 6** | Bundler con `manualChunks` y división automática de CSS/JS |
| **Three.js + React Three Fiber** | Renderizado WebGL PBR en un único `<Canvas>` transparente persistente |
| **GSAP + ScrollTrigger** | Línea de tiempo maestra sincronizada con el scroll (`scrub` + `snap`) y `gsap.matchMedia()` |
| **CSS Tokens + Grid 12 cols** | Sistema fluido con `clamp()`, retícula de 12 columnas y microtransiciones táctiles |

### Arquitectura del proyecto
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
    ├── App.tsx                         # Contenedor raíz, atmósfera multicapa, Preloader, Navbar, Canvas y Modal lazy
    ├── data/productConfig.ts           # Capacidades de almacenamiento y precios base
    ├── phone/                          # Geometría, materiales PBR y texturas procedurales Canvas2D del VOID V2
    ├── studio/StudioEnvironment.ts     # Generador procedural de entorno HDRI Softbox mediante PMREMGenerator
    ├── animation/                      # Coreografía modular GSAP (camera, phone, lighting, atmosphere, ui, config)
    ├── components/                     # PhoneExperience, LandingSections, Navbar, Preloader, ReserveModal, VoidLogoMark
    └── styles/                         # tokens.css (paleta VOID + clamp()) y landing.css (Grid 12 cols)
```

### Cómo funciona
1. **Geometría y materiales procedurales (`src/phone/*`)**: `createVoidPhoneModel()` construye el teléfono a escala real (`76 × 162 × 8.8 mm`) con `ExtrudeGeometry`, `LatheGeometry` y texturas Canvas2D (Albedo, Normal Sobel y Roughness). `setColorVariant()` cambia los 4 acabados sin reconstruir geometría.
2. **Escena R3F sin re-renders (`PhoneExperience.tsx`)**: el modelo se instancia una sola vez con `useMemo` dentro de una jerarquía de 3 grupos (`GsapPhoneStage → InteractiveDragStage → LevitationStage`) para aislar scroll, giro manual y levitación. Toda animación muta referencias de Three.js directamente.
3. **6 actos narrativos (`src/animation/*`)**:
   - **Act 01 — THE REVEAL** (`#08090B`): presentación editorial con apertura de iluminación y tipografía.
   - **Act 02 — THE MATERIAL** (`#E8E9E7`): superficie *Pearl* clara con el chasis centrado y adaptación automática del navbar.
   - **Act 03 — OPTICAL SYSTEM** (`#08090B`): macro al módulo de 4 lentes con énfasis en la luz Rim.
   - **Act 04 — SIGNATURE / IDENTITY** (`#15171B`): macro al emblema **V** en cromo espejo con exposición `0.84` y barrido HDRI sin sobreexposición.
   - **Act 05 — THE DISPLAY** (`#08090B`): revolución por perfil hasta revelar el frontal OLED `120 Hz`.
   - **Act 06 — YOUR VOID** (`#0E1014`): estudio interactivo 360°, 4 acabados, almacenamiento, panel retráctil en móvil/tablet y reserva.

### Instalación y ejecución
```bash
npm install          # Instalar dependencias
npm run dev          # Iniciar servidor local (http://localhost:5173)
npx tsc --noEmit     # Verificación estricta de TypeScript
npm run build        # Compilar para producción
npm run preview      # Previsualizar build de producción
```

<p align="right"><a href="#void-v2--industrial-series">↑ Volver arriba</a></p>

---

<a id="english"></a>
## English

Interactive product launch experience for the **VOID V2** flagship smartphone, built with **React 19, TypeScript, Three.js, React Three Fiber, and GSAP ScrollTrigger**.

The 3D smartphone geometry, procedural textures, PBR materials, and studio softbox HDRI environment are **100% procedurally generated in code** (zero external `.glb`/`.gltf` assets), orchestrated by a single scroll-driven cinematic choreography.

### Key Features
- **High-precision procedural 3D model**: CNC-chamfered brushed 6061-T6 aluminum unibody chassis, perimeter frame with industrial armor notches, raised quad-camera island with 4 multi-element optical lenses, Fresnel Quad-LED flash diffuser, 9 recessed Torx T2 screws, beveled mirror-chrome **V** emblem, flat front Always-On OLED display, diamond-knurled side slider, antenna bands, USB-C port, 5-hole speaker grille, and SIM tray.
- **Six-act cinematic choreography**: each act spans `100svh` and synchronizes camera framing, phone rotations, 3-point studio lighting, `ACESFilmic` exposure, HDRI reflection sweeps, and layered background atmosphere. Desktop features smooth **single-scroll section progression**; tablet and mobile keep native free scrolling.
- **4 real-time metallic finishes**: **Titanium Silver** (`TI-01`), **Obsidian** (`OB-02`), **Cobalt Blue** (`CB-03`), and **Champagne Gold** (`AU-04`), dynamically updating PBR materials, back-panel textures, and ambient studio wash.
- **Interactive studio configurator**: horizontal 360° drag turntable (`touch-action: pan-y` preserving vertical scroll), storage selector (`256 GB`, `512 GB`, `1 TB`), live pricing, retractable responsive drawer for unobstructed full-phone inspection, and a lazy-loaded reservation modal.
- **Performance & accessibility**: zero React re-renders during scroll, Vite vendor chunk splitting (`index.js` ~68 kB / ~21 kB gzip), `React.StrictMode`-safe cleanup, and `prefers-reduced-motion` support.

### Tech Stack
| Technology | Role |
| --- | --- |
| **React 19 + TypeScript** | Declarative UI, strict typing, and clean lifecycle management |
| **Vite 6** | Fast bundler with vendor `manualChunks` and CSS/JS code splitting |
| **Three.js + React Three Fiber** | WebGL PBR rendering inside a single persistent transparent `<Canvas>` |
| **GSAP + ScrollTrigger** | Master scroll-synced timeline (`scrub` + `snap`) and responsive `gsap.matchMedia()` |
| **CSS Tokens + 12-Col Grid** | Fluid `clamp()` design tokens, 12-column editorial grid, and tactile microtransitions |

### Project Architecture
```text
voidhphone-v2/
├── index.html                          # SEO metadata, Open Graph, Twitter Cards, JSON-LD, and Google Fonts (Sora + Inter)
├── public/
│   ├── favicon.svg                     # Vector V emblem projected directly from the 3D geometry
│   └── og-preview.png                  # Open Graph / Twitter Card preview image
├── screenshot.png                      # Hero section showcase screenshot
├── vite.config.ts                      # Vite + React plugin + vendor manualChunks configuration
└── src/
    ├── main.tsx                        # React 19 entry point (StrictMode)
    ├── App.tsx                         # Root shell, layered depth atmosphere, Preloader, Navbar, Canvas, and lazy Modal
    ├── data/productConfig.ts           # Storage tiers and launch pricing
    ├── phone/                          # Procedural 3D phone geometry, PBR materials, and Canvas2D maps
    ├── studio/StudioEnvironment.ts     # Procedural Softbox HDRI environment via PMREMGenerator
    ├── animation/                      # Modular GSAP choreography (camera, phone, lighting, atmosphere, ui, config)
    ├── components/                     # PhoneExperience, LandingSections, Navbar, Preloader, ReserveModal, VoidLogoMark
    └── styles/                         # tokens.css (VOID palette + clamp()) and landing.css (12-col grid)
```

### How It Works
1. **Procedural 3D geometry & PBR materials (`src/phone/*`)**: `createVoidPhoneModel()` builds the smartphone at real proportions (`76 × 162 × 8.8 mm`) using `ExtrudeGeometry`, `LatheGeometry`, and Canvas2D maps (Albedo, Sobel Normal, Roughness). `setColorVariant()` swaps all 4 finishes instantaneously without recreating geometry.
2. **Persistent R3F scene with zero re-renders (`PhoneExperience.tsx`)**: the model is instantiated once via `useMemo` inside a 3-layer group hierarchy (`GsapPhoneStage → InteractiveDragStage → LevitationStage`) so scroll animation, horizontal drag, and subtle levitation never collide. All camera, lighting, exposure, and HDRI updates mutate Three.js refs directly.
3. **Six narrative acts (`src/animation/*`)**:
   - **Act 01 — THE REVEAL** (`#08090B`): editorial introduction with staged rim-light and typography reveal.
   - **Act 02 — THE MATERIAL** (`#E8E9E7`): intentional *Pearl* light surface showcasing the brushed aluminum chassis with automatic light-mode navbar adaptation.
   - **Act 03 — OPTICAL SYSTEM** (`#08090B`): extreme macro close-up on the quad-camera module with enhanced rim lighting.
   - **Act 04 — SIGNATURE / IDENTITY** (`#15171B`): quiet macro showcase of the mirror-chrome **V** emblem with dynamic `0.84` exposure and slow HDRI sweep to prevent highlight clipping.
   - **Act 05 — THE DISPLAY** (`#08090B`): natural rotation through side profile into the front `120 Hz` LTPO OLED display.
   - **Act 06 — YOUR VOID** (`#0E1014`): interactive 360° studio stage, 4 metallic finishes, storage selector, retractable mobile/tablet panel, and reservation confirmation.

### Getting Started
```bash
npm install          # Install dependencies
npm run dev          # Start local dev server (http://localhost:5173)
npx tsc --noEmit     # Strict TypeScript type check
npm run build        # Build production bundle
npm run preview      # Preview production build
```

<p align="right"><a href="#void-v2--industrial-series">↑ Back to top</a></p>

---

<a id="português-brasil"></a>
## Português (Brasil)

Experiência web interativa de lançamento para o smartphone flagship **VOID V2**, desenvolvida com **React 19, TypeScript, Three.js, React Three Fiber e GSAP ScrollTrigger**.

O modelo 3D do aparelho, suas texturas, seus materiais PBR e o ambiente HDRI de estúdio fotográfico são **100% gerados de forma procedural via código** (sem arquivos externos `.glb`/`.gltf`), orquestrados por uma única coreografia cinematográfica sincronizada com o scroll.

### Principais recursos
- **Modelo 3D procedural de alta precisão**: chassi unibody em alumínio 6061-T6 escovado com chanfros CNC, moldura perimetral com recortes industriais, ilha elevada com 4 lentes ópticas multielemento, difusor Quad-LED Fresnel, 9 parafusos Torx T2, emblema **V** chanfrado em aço cromo espelhado, tela frontal OLED com Always-On Display, botão lateral recartilhado, faixas de antena, porta USB-C, alto-falante de 5 furos e bandeja SIM.
- **Coreografia cinematográfica em 6 atos**: cada ato ocupa `100svh` e sincroniza câmera, rotação do aparelho, iluminação de estúdio, exposição `ACESFilmic`, rotação do HDRI e atmosfera de fundo. No desktop conta com avanço de **1 scroll por seção**; no mobile e tablet preserva a rolagem livre natural.
- **4 acabamentos metálicos em tempo real**: **Prata Titânio** (`TI-01`), **Obsidiana** (`OB-02`), **Azul Cobalto** (`CB-03`) e **Ouro Champanhe** (`AU-04`), atualizando instantaneamente materiais, textura traseira e tonalidade ambiental do estúdio.
- **Configurador de estúdio interativo**: rotação horizontal 360° arrastando diretamente sobre o palco (`touch-action: pan-y` sem travar a rolagem vertical), seletor de armazenamento (`256 GB`, `512 GB`, `1 TB`), preço em tempo real, painel retrátil no responsivo para visualizar o aparelho por completo e modal de reserva carregado sob demanda (*lazy-loaded*).
- **Performance e acessibilidade**: zero re-renders de React durante o scroll, code-splitting por vendor no Vite (`index.js` ~68 kB / ~21 kB gzip), limpeza rigorosa compatível com `React.StrictMode` e suporte completo a `prefers-reduced-motion`.

### Stack tecnológica
| Tecnologia | Papel no projeto |
| --- | --- |
| **React 19 + TypeScript** | Interface declarativa, tipagem estrita e controle limpo de ciclo de vida |
| **Vite 6** | Bundler rápido com `manualChunks` e divisão automática de CSS/JS |
| **Three.js + React Three Fiber** | Renderização WebGL PBR em um único `<Canvas>` transparente persistente |
| **GSAP + ScrollTrigger** | Timeline mestre sincronizada com o scroll (`scrub` + `snap`) e `gsap.matchMedia()` |
| **CSS Tokens + Grid 12 cols** | Sistema fluido com `clamp()`, grade editorial de 12 colunas e microtransições táteis |

### Arquitetura do projeto
```text
voidhphone-v2/
├── index.html                          # Metadados SEO, Open Graph, Twitter Cards, JSON-LD e fontes (Sora + Inter)
├── public/
│   ├── favicon.svg                     # Emblema V vetorial projetado a partir da geometria 3D
│   └── og-preview.png                  # Imagem de pré-visualização Open Graph / Twitter Card
├── screenshot.png                      # Captura principal da seção Hero
├── vite.config.ts                      # Configuração Vite + React + manualChunks por vendor
└── src/
    ├── main.tsx                        # Ponto de entrada React 19 (StrictMode)
    ├── App.tsx                         # Container raiz, atmosfera em camadas, Preloader, Navbar, Canvas e Modal lazy
    ├── data/productConfig.ts           # Opções de armazenamento e preços de lançamento
    ├── phone/                          # Geometria 3D procedural, materiais PBR e mapas Canvas2D do VOID V2
    ├── studio/StudioEnvironment.ts     # Gerador procedural de ambiente HDRI Softbox com PMREMGenerator
    ├── animation/                      # Coreografia modular GSAP (camera, phone, lighting, atmosphere, ui, config)
    ├── components/                     # PhoneExperience, LandingSections, Navbar, Preloader, ReserveModal, VoidLogoMark
    └── styles/                         # tokens.css (paleta VOID + clamp()) e landing.css (Grid 12 cols)
```

### Como funciona
1. **Geometria e materiais procedurais (`src/phone/*`)**: `createVoidPhoneModel()` constrói o smartphone em escala real (`76 × 162 × 8.8 mm`) com `ExtrudeGeometry`, `LatheGeometry` e mapas Canvas2D (Albedo, Normal Sobel e Roughness). `setColorVariant()` alterna os 4 acabamentos instantaneamente sem reconstruir a geometria.
2. **Cena R3F persistente sem re-renders (`PhoneExperience.tsx`)**: o modelo é instanciado uma única vez com `useMemo` dentro de 3 grupos aninhados (`GsapPhoneStage → InteractiveDragStage → LevitationStage`), isolando scroll, rotação manual e levitação. Todas as animações de câmera, luzes, exposição e HDRI alteram referências do Three.js diretamente.
3. **6 atos narrativos (`src/animation/*`)**:
   - **Act 01 — THE REVEAL** (`#08090B`): abertura editorial com revelação progressiva da silhueta, luz de recorte e tipografia.
   - **Act 02 — THE MATERIAL** (`#E8E9E7`): transição para superfície *Pearl* clara com o chassi em destaque central e adaptação automática do navbar.
   - **Act 03 — OPTICAL SYSTEM** (`#08090B`): plano macro no módulo quádruplo de lentes com reforço de luz Rim.
   - **Act 04 — SIGNATURE / IDENTITY** (`#15171B`): macro silencioso no emblema **V** em cromo espelhado com exposição calibrada (`0.84`) e varredura HDRI sem estourar reflexos.
   - **Act 05 — THE DISPLAY** (`#08090B`): rotação fluida pelo perfil lateral até revelar a tela frontal OLED `120 Hz`.
   - **Act 06 — YOUR VOID** (`#0E1014`): estúdio interativo 360°, seleção de 4 acabamentos, armazenamento, painel retrátil no responsivo e modal de reserva.

### Instalação e execução local
```bash
npm install          # Instalar dependências
npm run dev          # Iniciar servidor de desenvolvimento (http://localhost:5173)
npx tsc --noEmit     # Verificação estrita de tipos TypeScript
npm run build        # Gerar build de produção
npm run preview      # Pré-visualizar o build de produção
```

<p align="right"><a href="#void-v2--industrial-series">↑ Voltar ao topo</a></p>
