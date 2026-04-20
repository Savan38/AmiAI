const ApiError = require('../utils/ApiError');

class CrudService {
  constructor(repository, moduleName) {
    this.repository = repository;
    this.moduleName = moduleName;
  }

  async list(filter = {}) {
    return this.repository.findAll(filter);
  }

  async create(payload) {
    return this.repository.create(payload);
  }

  async get(id) {
    const item = await this.repository.findById(id);
    if (!item) throw new ApiError(404, `${this.moduleName} not found`);
    return item;
  }

  async update(id, payload) {
    const item = await this.repository.updateById(id, payload);
    if (!item) throw new ApiError(404, `${this.moduleName} not found`);
    return item;
  }

  async remove(id) {
    const item = await this.repository.deleteById(id);
    if (!item) throw new ApiError(404, `${this.moduleName} not found`);
    return item;
  }
}

module.exports = CrudService;
