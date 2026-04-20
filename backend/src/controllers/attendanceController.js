const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Attendance = require('../models/Attendance');
const asyncHandler = require('../utils/asyncHandler');

const service = new CrudService(new BaseRepository(Attendance), 'Attendance');
const controller = createCrudController(service);

controller.summary = asyncHandler(async (req, res) => {
  const data = await Attendance.aggregate([
    {
      $group: {
        _id: '$studentId',
        present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        total: { $sum: 1 }
      }
    },
    {
      $project: {
        present: 1,
        total: 1,
        percentage: {
          $multiply: [{ $divide: ['$present', { $max: ['$total', 1] }] }, 100]
        }
      }
    }
  ]);

  res.json({ success: true, data });
});

module.exports = controller;
