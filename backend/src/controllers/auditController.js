const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const AuditLog = require('../models/AuditLog');

const service = new CrudService(new BaseRepository(AuditLog), 'Audit log');

module.exports = createCrudController(service);
