const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Assignment = require('../models/Assignment');
const asyncHandler = require('../utils/asyncHandler');

const service = new CrudService(new BaseRepository(Assignment), 'Assignment');
const controller = createCrudController(service);

controller.submit = asyncHandler(async (req, res) => {
  const filePath = req.file ? `/uploads/${req.file.filename}` : null;
  const assignment = await service.update(req.params.id, {
    submissionFile: filePath,
    status: 'submitted'
  });
  res.json({ success: true, data: assignment });
});

module.exports = controller;
