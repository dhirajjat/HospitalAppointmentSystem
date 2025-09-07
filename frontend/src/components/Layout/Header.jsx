import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="header">
      <div className="header-content">
        <h1>🏥 Hospital Appointment System</h1>
        <nav className="header-nav">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          {user?.role === 'patient' && (
            <Link to="/book-appointment" className="nav-link">Book Appointment</Link>
          )}
          <Link to="/appointments" className="nav-link">My Appointments</Link>
          <Link to="/users" className="nav-link">
            {user?.role === 'doctor' ? 'Patients' : 'Doctors'}
          </Link>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <span className={`user-role role-${user?.role}`}>
              {user?.role}
            </span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;