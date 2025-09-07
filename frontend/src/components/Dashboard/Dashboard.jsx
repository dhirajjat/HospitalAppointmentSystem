import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI, usersAPI } from '../../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    appointments: 0,
    scheduledAppointments: 0,
    completedAppointments: 0,
    users: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [appointmentsResponse, usersResponse] = await Promise.all([
        appointmentsAPI.getAppointments(),
        usersAPI.getAllUsers()
      ]);

      const appointments = appointmentsResponse.data;
      const users = usersResponse.data;

      setStats({
        appointments: appointments.length,
        scheduledAppointments: appointments.filter(app => app.status === 'scheduled').length,
        completedAppointments: appointments.filter(app => app.status === 'completed').length,
        users: users.length
      });

      // Get recent appointments (last 5)
      const sortedAppointments = appointments
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      
      setRecentAppointments(sortedAppointments);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h2>Welcome back, {user?.name}! 👋</h2>
        <p>You are logged in as a <strong>{user?.role}</strong></p>
        {user?.role === 'doctor' && user?.specialization && (
          <p>Specialization: <strong>{user.specialization}</strong></p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.scheduledAppointments}</h3>
          <p>Scheduled</p>
        </div>
        <div className="stat-card">
          <h3>{stats.completedAppointments}</h3>
          <p>Completed</p>
        </div>
        <div className="stat-card">
          <h3>{stats.users}</h3>
          <p>Total Users</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        {user?.role === 'patient' && (
          <div className="action-card">
            <h3>📅 Book New Appointment</h3>
            <p>Schedule an appointment with available doctors</p>
            <Link to="/book-appointment" className="btn btn-primary">
              Book Appointment
            </Link>
          </div>
        )}
        
        <div className="action-card">
          <h3>📋 View Appointments</h3>
          <p>Check your {user?.role === 'doctor' ? 'patient' : ''} appointments</p>
          <Link to="/appointments" className="btn btn-success">
            View Appointments
          </Link>
        </div>

        <div className="action-card">
          <h3>👥 View {user?.role === 'doctor' ? 'Patients' : 'Doctors'}</h3>
          <p>Browse available {user?.role === 'doctor' ? 'patients' : 'doctors'}</p>
          <Link to="/users" className="btn btn-warning">
            View {user?.role === 'doctor' ? 'Patients' : 'Doctors'}
          </Link>
        </div>
      </div>

      {/* Recent Appointments */}
      {recentAppointments.length > 0 && (
        <div className="card" style={{marginTop: '2rem'}}>
          <h3>Recent Appointments</h3>
          {recentAppointments.map((appointment) => (
            <div key={appointment._id} className="appointment-card">
              <div className="appointment-header">
                <div className="appointment-date">
                  {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                </div>
                <span className={`status-badge status-${appointment.status}`}>
                  {appointment.status}
                </span>
              </div>
              <div className="appointment-details">
                {user?.role === 'doctor' ? (
                  <p><strong>Patient:</strong> {appointment.patient?.name}</p>
                ) : (
                  <p><strong>Doctor:</strong> {appointment.doctor?.name} ({appointment.doctor?.specialization})</p>
                )}
                <p><strong>Reason:</strong> {appointment.reason}</p>
              </div>
            </div>
          ))}
          <Link to="/appointments" className="btn btn-primary">View All Appointments</Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;