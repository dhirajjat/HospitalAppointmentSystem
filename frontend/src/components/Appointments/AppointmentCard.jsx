import React from 'react';

const AppointmentCard = ({ appointment, userRole, onCancel, onUpdateStatus }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isUpcoming = () => {
    const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
    return appointmentDateTime > new Date() && appointment.status === 'scheduled';
  };

  const isPastDue = () => {
    const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
    return appointmentDateTime < new Date() && appointment.status === 'scheduled';
  };

  const canCancel = () => {
    const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
    const twoHoursFromNow = new Date(Date.now() + (2 * 60 * 60 * 1000));
    return appointmentDateTime > twoHoursFromNow && appointment.status === 'scheduled';
  };

  return (
    <div className={`appointment-card ${appointment.status}`}>
      <div className="appointment-header">
        <div className="appointment-date">
          {formatDate(appointment.date)} at {appointment.time}
          {isPastDue() && appointment.status === 'scheduled' && (
            <span style={{color: '#e74c3c', fontSize: '0.9em', marginLeft: '10px'}}>
              (Past Due)
            </span>
          )}
          {isUpcoming() && (
            <span style={{color: '#27ae60', fontSize: '0.9em', marginLeft: '10px'}}>
              (Upcoming)
            </span>
          )}
        </div>
        <span className={`status-badge status-${appointment.status}`}>
          {appointment.status}
        </span>
      </div>

      <div className="appointment-details">
        {userRole === 'doctor' ? (
          <div>
            <p><strong>👤 Patient:</strong> {appointment.patient?.name}</p>
            <p><strong>📞 Phone:</strong> {appointment.patient?.phone}</p>
            <p><strong>👶 Age:</strong> {appointment.patient?.age} years</p>
            <p><strong>⚧ Gender:</strong> {appointment.patient?.gender}</p>
          </div>
        ) : (
          <div>
            <p><strong>👨‍⚕️ Doctor:</strong> Dr. {appointment.doctor?.name}</p>
            <p><strong>🏥 Specialization:</strong> {appointment.doctor?.specialization}</p>
            <p><strong>📞 Phone:</strong> {appointment.doctor?.phone}</p>
          </div>
        )}
        
        <p><strong>📋 Reason:</strong> {appointment.reason}</p>
        
        {appointment.notes && (
          <p><strong>📝 Notes:</strong> {appointment.notes}</p>
        )}

        <p style={{color: '#666', fontSize: '0.9em', marginTop: '1rem'}}>
          <strong>Created:</strong> {new Date(appointment.createdAt).toLocaleDateString()} {new Date(appointment.createdAt).toLocaleTimeString()}
        </p>
      </div>

      <div className="appointment-actions">
        {/* Patient actions */}
        {userRole === 'patient' && appointment.status === 'scheduled' && canCancel() && (
          <button 
            className="btn btn-danger"
            onClick={() => onCancel(appointment._id)}
          >
            Cancel Appointment
          </button>
        )}

        {/* Doctor actions */}
        {userRole === 'doctor' && appointment.status === 'scheduled' && (
          <div>
            <button 
              className="btn btn-success"
              onClick={() => onUpdateStatus(appointment._id, 'completed')}
              style={{ marginRight: '0.5rem' }}
            >
              Mark as Completed
            </button>
            <button 
              className="btn btn-danger"
              onClick={() => onUpdateStatus(appointment._id, 'cancelled')}
            >
              Cancel Appointment
            </button>
          </div>
        )}

        {/* Show cancellation reason for past due appointments */}
        {userRole === 'patient' && appointment.status === 'scheduled' && !canCancel() && isUpcoming() && (
          <p style={{color: '#e74c3c', fontSize: '0.9em'}}>
            ⚠️ Cannot cancel (less than 2 hours remaining)
          </p>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;