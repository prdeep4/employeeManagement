import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <header className="app-topbar">
      <div className="app-topbar-inner">
        <div className="d-flex align-items-center text-white gap-3 ms-auto">
          <span className="small text-white-50 d-none d-sm-inline">Welcome,</span>
          <span className="small text-truncate" style={{ maxWidth: '14rem' }} title={user?.email}>
            {user?.email}
          </span>
          <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
