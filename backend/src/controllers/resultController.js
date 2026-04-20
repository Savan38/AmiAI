const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Result = require('../models/Result');

const service = new CrudService(new BaseRepository(Result), 'Result');

module.exports = createCrudController(service);
