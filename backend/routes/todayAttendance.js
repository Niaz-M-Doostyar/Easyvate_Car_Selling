// routes/todayAttendance.js
const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const PunchLog = require('../models/PunchLog');
const TimeSetting = require('../models/TimeSetting');

// Attendance settings and biometric dates are business-local Afghanistan time.
// The VPS runs in Europe/Berlin, so server-local Date#setHours would apply the
// configured checkout several hours late.
const AFGHANISTAN_UTC_OFFSET = '+04:30';
const AFGHANISTAN_OFFSET_MINUTES = 270;

const getWorkHours = async () => {
  const [start, end] = await Promise.all([
    TimeSetting.findOne({ where: { key: 'work_start_time' } }),
    TimeSetting.findOne({ where: { key: 'work_end_time' } }),
  ]);
  return {
    start: start?.value || '08:00',
    end: end?.value || '17:00',
  };
};

const getAfghanistanDate = (date = new Date()) => (
  new Date(date.getTime() + AFGHANISTAN_OFFSET_MINUTES * 60 * 1000)
    .toISOString()
    .slice(0, 10)
);

// Convert an Afghanistan business time to its actual UTC instant.
const parseTimeToDate = (timeStr, baseDate) => {
  const date = getAfghanistanDate(baseDate);
  return new Date(`${date}T${timeStr}:00${AFGHANISTAN_UTC_OFFSET}`);
};

router.get('/', async (req, res) => {
  try {
    const today = getAfghanistanDate();
    const employees = await Employee.findAll({ attributes: ['id', 'fullName'], order: [['fullName', 'ASC']] });
    const punches = await PunchLog.findAll({
      where: { date: today },
      order: [['punchTime', 'ASC']]
    });

    // Group punches by employee
    const employeePunches = {};
    punches.forEach(p => {
      if (!employeePunches[p.employeeId]) employeePunches[p.employeeId] = [];
      employeePunches[p.employeeId].push(p.punchTime);
    });

    const workHours = await getWorkHours();

    const result = [];
    for (const emp of employees) {
      const times = employeePunches[emp.id] || [];
      const pairs = [];

      let i = 0;
      while (i < times.length) {
        const checkIn = times[i];
        let checkOut = null;
        let j = i + 1;

        // Find the first punch that is >= 3 minutes after checkIn
        while (j < times.length) {
          const diffMinutes = (times[j] - checkIn) / (1000 * 60);
          if (diffMinutes >= 3) {
            checkOut = times[j];
            i = j + 1; // skip past the OUT punch
            break;
          }
          j++; // ignore this punch (less than 3 min)
        }

        // Only apply the configured automatic checkout after that time has
        // actually passed. Before then, an unmatched biometric punch remains
        // an open check-in instead of displaying a future/static checkout.
        if (!checkOut) {
          const scheduledEnd = parseTimeToDate(workHours.end, checkIn);
          if (new Date() >= scheduledEnd) checkOut = scheduledEnd;
          i = times.length; // we're done for this employee
        }

        pairs.push({ checkIn, checkOut });
      }

      // If there are no punches at all, show empty
      if (pairs.length === 0) {
        pairs.push({ checkIn: null, checkOut: null });
      }
      result.push({
        employeeId: emp.id,
        employeeName: emp.fullName,
        pairs,
        workHours,
      });
    }

    res.set('Cache-Control', 'no-store');
    res.json({ success: true, workHours, data: result });
  } catch (error) {
    console.error('Today attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
