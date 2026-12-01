import { Link, NavLink, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();
  const isListActive = pathname === "/" || pathname === "/complaints";

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <div className="brand-group">
          <span className="brand-logo" aria-hidden="true">
            BH
          </span>
          <Link className="brand" to="/">
            Barangay Helpdesk
          </Link>
        </div>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={() => (isListActive ? "active" : "")}
          >
            Complaints
          </NavLink>
          <NavLink
            to="/complaints/new"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Add Complaint
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
