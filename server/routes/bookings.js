const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Turf = require('../models/Turf');

// GET bookings
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.date) filter.date = req.query.date;
    if (req.query.turfId) filter.turfId = req.query.turfId;
    if (req.query.customerPhone) filter.customerPhone = req.query.customerPhone;

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

// POST a new booking
router.post('/', async (req, res) => {
  try {
    if (!req.body.turfId || !req.body.date || !req.body.time || !req.body.customerName || !req.body.customerPhone) {
      return res.status(400).json({ message: 'Missing required booking fields' });
    }
    const turfExists = await Turf.findById(req.body.turfId);
    if (!turfExists) {
      return res.status(404).json({ message: 'Selected Turf not found' });
    }

    const newBooking = new Booking({
      turfId: req.body.turfId,
      turfName: req.body.turfName || turfExists.name,
      customerName: req.body.customerName,
      customerPhone: req.body.customerPhone,
      date: req.body.date,
      time: req.body.time,
      price: req.body.price,
      offerCode: req.body.offerCode,
      bookingStatus: req.body.bookingStatus || 'Confirmed',
      paymentStatus: req.body.paymentStatus || 'Paid'
    });

    const savedBooking = await newBooking.save();
    res.status(201).json(savedBooking);
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ message: 'Error creating booking' });
  }
});

// PUT update booking (status, paymentStatus, etc.)
router.put('/:id', async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(updated);
  } catch (err) {
    console.error('Error updating booking:', err);
    res.status(500).json({ message: 'Error updating booking' });
  }
});

// DELETE booking
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json({ message: 'Booking deleted successfully' });
  } catch (err) {
    console.error('Error deleting booking:', err);
    res.status(500).json({ message: 'Error deleting booking' });
  }
});

module.exports = router;
