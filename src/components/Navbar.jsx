import { NavLink } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        File<span>Vault</span>
      </div>
      
      <NavLink 
        to="/" 
        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
      >
        Upload
      </NavLink>
      
      <NavLink 
        to="/download" 
        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
      >
        Download
      </NavLink>
    </nav>
  );
}
