const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const User = require('../models/User');

const service = new CrudService(new BaseRepository(User), 'User');

module.exports = createCrudController(service);
