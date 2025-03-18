import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
      <Link className="navbar-brand" to="/">SmartClass</Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarContent">
        <ul className="navbar-nav mr-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/about">About Us</Link>
          </li>
        </ul>
        <div className="auth-buttons">
          <button className="btn btn-outline-primary me-2" data-bs-toggle="modal" data-bs-target="#loginModal">
            Log In
          </button>
          <Link to="/create-account" className="btn btn-primary">Create Account</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
