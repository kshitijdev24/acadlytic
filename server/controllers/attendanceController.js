const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');

exports.getAttendancePercentage = async (req, res) => {
  const { studentId, subjectId, start, end } = req.query;
  try {
    const startDate = new Date(start);
    const endDate = new Date(end);

    const result = await Attendance.aggregate([
      { $match: { 
          studentId: mongoose.Types.ObjectId(studentId), 
          subjectId: mongoose.Types.ObjectId(subjectId), 
          date: { $gte: startDate, $lte: endDate } 
        } 
      },
      { $group: {
          _id: null,
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } }
      }},
      { $project: {
          _id: 0,
          attendancePct: { $multiply: [{ $divide: ["$present", "$total"] }, 100] }
      }}
    ]);

    res.json(result[0] || { attendancePct: 0 });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};