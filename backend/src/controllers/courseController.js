const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Course = require('../models/Course');

const service = new CrudService(new BaseRepository(Course), 'Course');

module.exports = createCrudController(service);
