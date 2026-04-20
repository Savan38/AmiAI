const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    roleName: {
      type: String,
      enum: ['student', 'faculty', 'admin', 'superadmin'],
      unique: true,
      sparse: true
    },
    name: {
      type: String,
      enum: ['student', 'faculty', 'admin', 'superadmin'],
      unique: true,
      required: true
    },
    permissions: [{ type: String, required: true }]
  },
  { timestamps: true }
);

roleSchema.pre('validate', function syncRoleNames(next) {
  if (!this.roleName && this.name) this.roleName = this.name;
  if (!this.name && this.roleName) this.name = this.roleName;
  next();
});

module.exports = mongoose.model('Role', roleSchema);
