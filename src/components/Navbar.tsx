import { VoidLogoMark } from './VoidLogoMark';

const NAV_ITEMS = [
  { href: '#section-hero', id: 'section-hero', label: 'Overview' },
  { href: '#section-chassis', id: 'section-chassis', label: 'Design' },
  { href: '#section-optics', id: 'section-optics', label: 'Camera' },
  { href: '#section-display', id: 'section-display', label: 'Display' },
  { href: '#section-configurator', id: 'section-configurator', label: 'Configure' },
] as const;

interface NavbarProps {
  onOpenReserve: () => void;
}

export function Navbar({ onOpenReserve }: NavbarProps) {
  return (
    <header id="void-navbar" className="product-nav" data-theme="dark">
      <div className="product-nav__inner">
        <a href="#section-hero" className="product-nav__brand">
          <VoidLogoMark size={20} className="product-nav__mark" />
          <span className="product-nav__wordmark">VOID</span>
        </a>

        <nav className="product-nav__links" aria-label="Product navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              data-nav-target={item.id}
              data-active={item.id === 'section-hero' ? 'true' : 'false'}
              className="product-nav__link"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button type="button" className="product-nav__cta" onClick={onOpenReserve}>
          Reserve
        </button>
      </div>
    </header>
  );
}
