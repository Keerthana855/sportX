const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     String,
  image:    String,
  price:    Number,
  quantity: { type: Number, required: true, min: 1 },
  size:     String,
  color:    String
});

const orderSchema = new mongoose.Schema(
  {
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems:[orderItemSchema],
    shippingAddress: {
      name:    String,
      street:  String,
      city:    String,
      state:   String,
      pincode: String,
      country: { type: String, default: 'India' },
      phone:   String
    },
    paymentMethod:  { type: String, required: true, enum: ['stripe', 'cod'] },
    paymentResult:  {
      id: String,
      status: String,
      update_time: String,
      email_address: String
    },
    itemsPrice:    { type: Number, required: true },
    shippingPrice: { type: Number, default: 0 },
    taxPrice:      { type: Number, default: 0 },
    totalPrice:    { type: Number, required: true },
    isPaid:        { type: Boolean, default: false },
    paidAt:        Date,
    orderStatus:   {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending'
    },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    trackingNumber: String,
    notes: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
