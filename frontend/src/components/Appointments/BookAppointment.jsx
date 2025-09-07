import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI, usersAPI } from '../../services/api';

const BookAppointment = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    doctorId: '',
    date: '',
    time: '',
    reason: '',
    notes: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Time slots available for booking
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30'
  ];

  useEffect(() => {
    if (user?.role !== 'patient') {
      navigate('/dashboard');
      return;
    }
    fetchDoctors();
  }, [user, navigate]);

  const fetchDoctors = async () => {
    try {
      const response = await usersAPI.getDoctors();
      setDoctors(response.data);
    } catch (error) {
      setError('Error fetching doctors');
      console.error('Error fetching doctors:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validation
    if (!formData.doctorId || !formData.date || !formData.time || !formData.reason) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    // Check if date is not in the past
    const appointmentDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (appointmentDate < today) {
      setError('Cannot book appointment for past dates');
      setLoading(false);
      return;
    }

    try {
      const response = await appointmentsAPI.bookAppointment(formData);
      setSuccess('Appointment booked successfully!');
      
      // Reset form
      setFormData({
        doctorId: '',
        date: '',
        time: '',
        reason: '',
        notes: ''
      });
      
      // Redirect to appointments after 2 seconds
      setTimeout(() => {
        navigate('/appointments');
      }, 2000);
      
    } catch (error) {
      setError(error.response?.data?.message || 'Error booking appointment');
      console.error('Error booking appointment:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  return (
    <div className="form-container" style={{maxWidth: '600px'}}>
      <h2>📅 Book New Appointment</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="doctorId">Select Doctor: *</label>
          <select
            id="doctorId"
            name="doctorId"
            className="form-control"
            value={formData.doctorId}
            onChange={handleChange}
            required
          >
            <option value="">Choose a doctor...</option>
            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                Dr. {doctor.name} - {doctor.specialization}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Appointment Date: *</label>
          <input
            type="date"
            id="date"
            name="date"
            className="form-control"
            value={formData.date}
            onChange={handleChange}
            min={getMinDate()}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="time">Appointment Time: *</label>
          <select
            id="time"
            name="time"
            className="form-control"
            value={formData.time}
            onChange={handleChange}
            required
          >
            <option value="">Select time...</option>
            {timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="reason">Reason for Visit: *</label>
          <textarea
            id="reason"
            name="reason"
            className="form-control"
            rows="3"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Briefly describe your symptoms or reason for visit"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Additional Notes:</label>
          <textarea
            id="notes"
            name="notes"
            className="form-control"
            rows="2"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Any additional information (optional)"
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>

      <div className="card" style={{marginTop: '2rem'}}>
        <h3>📝 Booking Guidelines</h3>
        <ul style={{textAlign: 'left', paddingLeft: '1.5rem'}}>
          <li>Appointments can only be booked for future dates</li>
          <li>Please arrive 15 minutes before your appointment time</li>
          <li>You can cancel appointments up to 2 hours before the scheduled time</li>
          <li>Bring a valid ID and any relevant medical documents</li>
        </ul>
      </div>
    </div>
  );
};

export default BookAppointment;