const express = require('express');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Book appointment
router.post('/book', auth, async (req, res) => {
  try {
    const { doctorId, date, time, reason, notes } = req.body;

    // Check if doctor exists and is actually a doctor
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(400).json({ message: 'Invalid doctor selected' });
    }

    // Check if patient is actually a patient
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: 'Only patients can book appointments' });
    }

    // Check if the time slot is already booked
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: new Date(date),
      time,
      status: 'scheduled'
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'This time slot is already booked' });
    }

    // Create new appointment
    const appointment = new Appointment({
      patient: req.user._id,
      doctor: doctorId,
      date: new Date(date),
      time,
      reason,
      notes,
      status: 'scheduled'
    });

    await appointment.save();

    // Populate the appointment with user details
    await appointment.populate('patient', 'name email phone');
    await appointment.populate('doctor', 'name email specialization');

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(400).json({ message: error.message });
  }
});

// Get all appointments (filtered by user role)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};

    // If user is a patient, show only their appointments
    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    }
    // If user is a doctor, show only their appointments
    else if (req.user.role === 'doctor') {
      query.doctor = req.user._id;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone age gender')
      .populate('doctor', 'name email specialization phone')
      .sort({ date: 1, time: 1 });

    res.json(appointments);
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get appointment by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email phone age gender')
      .populate('doctor', 'name email specialization phone');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user has permission to view this appointment
    if (
      req.user.role === 'patient' && appointment.patient._id.toString() !== req.user._id.toString() ||
      req.user.role === 'doctor' && appointment.doctor._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(appointment);
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel appointment
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user has permission to cancel this appointment
    if (
      req.user.role === 'patient' && appointment.patient.toString() !== req.user._id.toString() ||
      req.user.role === 'doctor' && appointment.doctor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if appointment is already cancelled
    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Appointment is already cancelled' });
    }

    // Cancel the appointment
    appointment.status = 'cancelled';
    await appointment.save();

    // Populate the updated appointment
    await appointment.populate('patient', 'name email phone');
    await appointment.populate('doctor', 'name email specialization');

    res.json({
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update appointment status (for doctors)
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['scheduled', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Only doctors can update appointment status
    if (req.user.role !== 'doctor' || appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    appointment.status = status;
    await appointment.save();

    // Populate the updated appointment
    await appointment.populate('patient', 'name email phone');
    await appointment.populate('doctor', 'name email specialization');

    res.json({
      message: 'Appointment status updated successfully',
      appointment
    });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;