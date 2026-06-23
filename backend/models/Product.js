const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    slug:        { type: String, unique: true },
    description: { type: String, required: true },
    price:       { type: Number, required: true, min: 0 },
    discountPrice:{ type: Number, default: 0 },
    category:    {
      type: String,
      required: true,
      enum: ['Football', 'Cricket', 'Basketball', 'Running', 'Gym', 'Swimming', 'Cycling', 'Tennis', 'Apparel', 'Footwear', 'Accessories']
    },
    brand:       { type: String, required: true },
    images:      [{ url: String, public_id: String }],
    stock:       { type: Number, required: true, default: 0 },
    sizes:       [String],
    colors:      [String],
    ratings:     { type: Number, default: 0 },
    numReviews:  { type: Number, default: 0 },
    isFeatured:  { type: Boolean, default: false },
    tags:        [String],
    weight:      Number,
    dimensions:  { length: Number, width: Number, height: Number }
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Auto-generate slug from name
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');
  }
  next();
});

// Virtual: discount percentage
productSchema.virtual('discountPercent').get(function () {
  if (!this.discountPrice || this.discountPrice >= this.price) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

module.exports = mongoose.model('Product', productSchema);
