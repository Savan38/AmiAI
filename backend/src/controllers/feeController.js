const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Fee = require('../models/Fee');
const asyncHandler = require('../utils/asyncHandler');

const service = new CrudService(new BaseRepository(Fee), 'Fee');
const controller = createCrudController(service);

controller.pay = asyncHandler(async (req, res) => {
  const fee = await service.update(req.params.id, {
    status: 'paid',
    paidAt: new Date()
  });

  res.json({ success: true, data: fee });
});

module.exports = controller;
