const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role:     { type: String, enum: ['customer', 'admin'], default: 'customer' },
    avatar:   { type: String, default: '' },
    phone:    { type: String, default: '' },
    addresses: [
      {
        label:    String,
        street:   String,
        city:     String,
        state:    String,
        pincode:  String,
        country:  { type: String, default: 'India' },
        isDefault:{ type: Boolean, default: false }
      }
    ],
    wishlist:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    isVerified:{ type: Boolean, default: false },
    isActive:  { type: Boolean, default: true },
    resetPasswordToken:   String,
    resetPasswordExpires: Date
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
