const mongoose = require('mongoose');

const placementSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, index: true },
    role: { type: String, required: true },
    packageLpa: { type: Number, required: true, min: 0 },
    driveDate: { type: Date, required: true, index: true },
    status: { type: String, enum: ['upcoming', 'completed'], default: 'upcoming', index: true },
    offerCount: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Placement', placementSchema);
