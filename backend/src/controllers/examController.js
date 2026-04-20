const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Exam = require('../models/Exam');

const service = new CrudService(new BaseRepository(Exam), 'Exam');

module.exports = createCrudController(service);
