const express = require('express');
const router = express.Router();
const Turf = require('../models/Turf');

// GET all turfs (Active only by default, or all when ?all=true)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { status: 'Active' };
    const turfs = await Turf.find(filter).sort({ createdAt: -1 });
    res.json(turfs);
  } catch (err) {
    console.error('Error fetching turfs:', err);
    res.status(500).json({ message: 'Error fetching turfs' });
  }
});

// GET a specific turf by ID
router.get('/:id', async (req, res) => {
  try {
    const turf = await Turf.findById(req.params.id);
    if (!turf) {
      return res.status(404).json({ message: 'Turf not found' });
    }
    res.json(turf);
  } catch (err) {
    console.error('Error fetching turf by ID:', err);
    res.status(500).json({ message: 'Error fetching turf details' });
  }
});

// POST - Create a new turf
router.post('/', async (req, res) => {
  try {
    const newTurf = new Turf(req.body);
    const savedTurf = await newTurf.save();
    res.status(201).json(savedTurf);
  } catch (err) {
    console.error('Error creating turf:', err);
    res.status(500).json({ message: 'Error creating turf' });
  }
});

// PUT - Update a turf
router.put('/:id', async (req, res) => {
  try {
    const updatedTurf = await Turf.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedTurf) {
      return res.status(404).json({ message: 'Turf not found' });
    }
    res.json(updatedTurf);
  } catch (err) {
    console.error('Error updating turf:', err);
    res.status(500).json({ message: 'Error updating turf' });
  }
});

// DELETE - Deactivate a turf
router.delete('/:id', async (req, res) => {
  try {
    const turf = await Turf.findByIdAndUpdate(
      req.params.id,
      { status: 'Inactive' },
      { new: true }
    );
    if (!turf) {
      return res.status(404).json({ message: 'Turf not found' });
    }
    res.json({ message: 'Turf deactivated successfully', turf });
  } catch (err) {
    console.error('Error deactivating turf:', err);
    res.status(500).json({ message: 'Error deactivating turf' });
  }
});

module.exports = router;
