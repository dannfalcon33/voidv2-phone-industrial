import { VoidLogoMark } from './VoidLogoMark';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="section-footer" className="site-footer">
      <div className="site-footer__container">
        <div className="editorial-grid site-footer__top">
          {/* Brand Column — Company Brand VOID only (no V2 model suffix) */}
          <div className="footer-col footer-col--brand">
            <a href="#section-hero" className="footer-brand">
              <VoidLogoMark size={24} />
              <span className="footer-brand__name">VOID</span>
            </a>
            <p className="footer-tagline">
              Precision mobile engineering crafted in brushed 6061-T6 aluminum, optical crystal, and industrial metallic finishes.
            </p>
            <p className="footer-meta-date tabular">
              Launch Edition · Updated December {currentYear}
            </p>
          </div>

          {/* Product Navigation */}
          <div className="footer-col footer-col--nav">
            <h3 className="footer-heading">PRODUCT</h3>
            <ul className="footer-list">
              <li><a href="#section-hero">Overview</a></li>
              <li><a href="#section-chassis">Design</a></li>
              <li><a href="#section-optics">Camera</a></li>
              <li><a href="#section-display">Display</a></li>
              <li><a href="#section-configurator">Configure</a></li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="footer-col footer-col--legal">
            <h3 className="footer-heading">LEGAL</h3>
            <ul className="footer-list">
              <li><a href="#footer-terms">Terms &amp; Conditions</a></li>
              <li><a href="#footer-privacy">Privacy Policy</a></li>
              <li><a href="#footer-warranty">Warranty &amp; Returns</a></li>
              <li><a href="#footer-cookies">Cookie Notice</a></li>
            </ul>
          </div>

          {/* Contact & Release */}
          <div className="footer-col footer-col--contact">
            <h3 className="footer-heading">CONTACT</h3>
            <ul className="footer-list">
              <li><span>reservations@void-industrial.com</span></li>
              <li><span>support@void-industrial.com</span></li>
              <li><span>Insured international shipping</span></li>
              <li><span>Industrial Series · Limited availability</span></li>
            </ul>
          </div>
        </div>

        {/* Terms, Privacy & Legal Disclosures */}
        <div className="site-footer__legal-blocks">
          <div id="footer-terms" className="legal-note">
            <strong>Reservation Terms &amp; Conditions:</strong> Requests submitted on this site represent a priority launch reservation with no automatic billing. Displayed prices are in US Dollars (USD) and exclude local taxes, customs duties, or regional import fees applicable at final checkout.
          </div>
          <div id="footer-privacy" className="legal-note">
            <strong>Privacy &amp; Data Policy:</strong> Information submitted through the reservation request form (name, email address, phone number, and location) is used solely to manage your reservation queue and deliver official availability updates from VOID.
          </div>
          <div id="footer-warranty" className="legal-note">
            <strong>Warranty &amp; Specifications:</strong> VOID Industrial Technology provides a 2-year limited hardware warranty covering manufacturing defects. Final production specifications, materials, and finishes are subject to CNC manufacturing tolerances.
          </div>
          <div id="footer-cookies" className="legal-note">
            <strong>Cookies &amp; Security:</strong> This website operates without third-party advertising trackers and enforces strict Content Security Policy (CSP) headers to safeguard your browsing session.
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="site-footer__bottom">
          <span className="tabular">© {currentYear} VOID Industrial Technology. All rights reserved.</span>
          <span>VOID Industrial Technology</span>
        </div>
      </div>
    </footer>
  );
}
