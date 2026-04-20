const asyncHandler = require('../utils/asyncHandler');

const createCrudController = (service) => ({
  list: asyncHandler(async (req, res) => {
    const items = await service.list(req.query || {});
    res.json({ success: true, data: items });
  }),

  create: asyncHandler(async (req, res) => {
    const item = await service.create(req.body);
    res.status(201).json({ success: true, data: item });
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await service.get(req.params.id);
    res.json({ success: true, data: item });
  }),

  update: asyncHandler(async (req, res) => {
    const item = await service.update(req.params.id, req.body);
    res.json({ success: true, data: item });
  }),

  remove: asyncHandler(async (req, res) => {
    await service.remove(req.params.id);
    res.json({ success: true, message: 'Deleted successfully' });
  })
});

module.exports = createCrudController;
