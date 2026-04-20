class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  create(payload) {
    return this.model.create(payload);
  }

  findAll(filter = {}, options = {}) {
    return this.model.find(filter, null, options).sort({ createdAt: -1 });
  }

  findById(id) {
    return this.model.findById(id);
  }

  updateById(id, payload) {
    return this.model.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  }

  deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }
}

module.exports = BaseRepository;
