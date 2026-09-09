const express = require('express');
const router = express.Router();
const TimeSetting = require('../models/TimeSetting');

const DEFAULT_WORK_HOURS = { start: '08:00', end: '17:00' };
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const disableCaching = (res) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  });
};

// GET work hours
router.get('/work-hours', async (req, res) => {
  try {
    disableCaching(res);
    const [start, end] = await Promise.all([
      TimeSetting.findOne({ where: { key: 'work_start_time' } }),
      TimeSetting.findOne({ where: { key: 'work_end_time' } }),
    ]);
    res.json({
      start: start?.value || DEFAULT_WORK_HOURS.start,
      end: end?.value || DEFAULT_WORK_HOURS.end,
    });
  } catch (error) {
    console.error('Failed to load work hours:', error);
    res.status(500).json({ success: false, error: 'Failed to load work hours' });
  }
});

// UPDATE work hours (only Super Admin)
router.put('/work-hours', async (req, res) => {
  const start = String(req.body?.start || '').trim();
  const end = String(req.body?.end || '').trim();

  if (!TIME_PATTERN.test(start) || !TIME_PATTERN.test(end) || start === end) {
    return res.status(400).json({
      success: false,
      error: 'Start and end must be different valid times in HH:MM format',
    });
  }

  const transaction = await TimeSetting.sequelize.transaction();
  try {
    // Delete then create is intentional: it also repairs older databases whose
    // time_setting table was created without the model's primary key.
    await TimeSetting.destroy({
      where: { key: ['work_start_time', 'work_end_time'] },
      transaction,
    });
    await TimeSetting.bulkCreate([
      { key: 'work_start_time', value: start },
      { key: 'work_end_time', value: end },
    ], { transaction });
    await transaction.commit();

    disableCaching(res);
    res.json({ success: true, start, end });
  } catch (error) {
    await transaction.rollback();
    console.error('Failed to save work hours:', error);
    res.status(500).json({ success: false, error: 'Failed to save work hours' });
  }
});

module.exports = router;
