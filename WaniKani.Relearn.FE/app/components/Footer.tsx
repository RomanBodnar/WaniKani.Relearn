import { Link, useRouteLoaderData } from "react-router";
import { useCookieConsent } from "~/hooks/useCookieConsent";
import "./Footer.css";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { openPolicyModal } = useCookieConsent();
  const rootData = useRouteLoaderData("root") as { isLoggedIn: boolean } | undefined;
  const isLoggedIn = rootData?.isLoggedIn || false;

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              bonpom
            </Link>
            <p className="footer-tagline">
              A focused Japanese study companion — practice real sentence reading, verb conjugations, and your own vocabulary decks.
            </p>
          </div>

          <div className="footer-nav-grid">
            <div className="footer-nav-col">
              <h4 className="footer-links-title">Study & Practice</h4>
              <ul className="footer-links-list">
                <li><Link to="/reading-practice" className="footer-nav-link">Sentence Reading</Link></li>
                <li><Link to="/grammar/exercise" className="footer-nav-link">Verb Conjugation</Link></li>
                <li><Link to="/grammar" className="footer-nav-link">Grammar Guides</Link></li>
              </ul>
            </div>

            <div className="footer-nav-col">
              <h4 className="footer-links-title">Japanese Library</h4>
              <ul className="footer-links-list">
                <li><Link to="/vocabulary" className="footer-nav-link">Vocabulary Library</Link></li>
                <li><Link to="/vocabulary/new" className="footer-nav-link">Personal Wordbook</Link></li>
                <li><Link to="/kanji" className="footer-nav-link">Kanji & Radicals</Link></li>
              </ul>
            </div>

            <div className="footer-nav-col">
              <h4 className="footer-links-title">Account & Settings</h4>
              <ul className="footer-links-list">
                <li><Link to="/settings" className="footer-nav-link">Preferences</Link></li>
                {isLoggedIn ? (
                  <li><Link to="/profile" className="footer-nav-link">My Profile</Link></li>
                ) : (
                  <li><Link to="/login" className="footer-nav-link">Log In / Sign Up</Link></li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} bonpom. Japanese study companion.
          </p>
          <nav className="footer-legal-links" aria-label="Legal and Privacy Links">
            <Link to="/cookies-policy" className="footer-legal-link">
              Cookie Policy
            </Link>
            <span className="footer-link-divider">•</span>
            <Link to="/technology-list" className="footer-legal-link">
              Technology List
            </Link>
            <span className="footer-link-divider">•</span>
            <button
              type="button"
              className="footer-legal-button"
              onClick={openPolicyModal}
            >
              Cookie Settings
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
