import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI } from '../../services/api';
import AppointmentCard from './AppointmentCard';

const AppointmentList = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, scheduled, completed, cancelled

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [appointments, filter]);

  const fetchAppointments = async () => {
    try {
      const response = await appointmentsAPI.getAppointments();
      setAppointments(response.data);
    } catch (error) {
      setError('Error fetching appointments');
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    if (filter === 'all') {
      setFilteredAppointments(appointments);
    } else {
      setFilteredAppointments(appointments.filter(app => app.status === filter));
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await appointmentsAPI.cancelAppointment(appointmentId);
        // Update local state
        setAppointments(appointments.map(app => 
          app._id === appointmentId ? { ...app, status: 'cancelled' } : app
        ));
      } catch (error) {
        alert('Error cancelling appointment: ' + (error.response?.data?.message || 'Unknown error'));
      }
    }
  };

  const handleUpdateStatus = async (appointmentId, status) => {
    try {
      await appointmentsAPI.updateAppointmentStatus(appointmentId, status);
      // Update local state
      setAppointments(appointments.map(app => 
        app._id === appointmentId ? { ...app, status } : app
      ));
    } catch (error) {
      alert('Error updating appointment: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  if (loading) {
    return <div className="loading">Loading appointments...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <div className="card">
        <h2>
          📅 My Appointments 
          {user?.role === 'doctor' && ' (Patient Appointments)'}
        </h2>
        
        {/* Filter buttons */}
        <div style={{ marginBottom: '1rem' }}>
          <button 
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('all')}
            style={{ marginRight: '0.5rem' }}
          >
            All ({appointments.length})
          </button>
          <button 
            className={`btn ${filter === 'scheduled' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('scheduled')}
            style={{ marginRight: '0.5rem' }}
          >
            Scheduled ({appointments.filter(app => app.status === 'scheduled').length})
          </button>
          <button 
            className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('completed')}
            style={{ marginRight: '0.5rem' }}
          >
            Completed ({appointments.filter(app => app.status === 'completed').length})
          </button>
          <button 
            className={`btn ${filter === 'cancelled' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled ({appointments.filter(app => app.status === 'cancelled').length})
          </button>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="card text-center">
          <h3>No appointments found</h3>
          <p>
            {filter === 'all' 
              ? "You don't have any appointments yet." 
              : `You don't have any ${filter} appointments.`
            }
          </p>
          {user?.role === 'patient' && (
            <a href="/book-appointment" className="btn btn-primary">
              Book Your First Appointment
            </a>
          )}
        </div>
      ) : (
        <div>
          {filteredAppointments
            .sort((a, b) => {
              // Sort by date and time
              const dateA = new Date(`${a.date} ${a.time}`);
              const dateB = new Date(`${b.date} ${b.time}`);
              return dateB - dateA; // Most recent first
            })
            .map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
                userRole={user?.role}
                onCancel={handleCancelAppointment}
                onUpdateStatus={handleUpdateStatus}
              />
            ))
          }
        </div>
      )}
    </div>
  );
};

export default AppointmentList;