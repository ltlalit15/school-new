const mongoose = require("mongoose");
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    require: true,
  },
  category: {
    type: String,
    require: true,
  },
  price: {
    type: String,
    require: true,
  },
  sku: {
    type: String,
    require: true,
  },
  device: {
    type: String,
    require: true,
  },
  brand: {
   type: String,
   require: true,
 },
 warrantyPeriod: {
   type: String,
   require: true,
 },
  description: {
    type: String,
    require: true,
  },
  quantity: {
    type: String,
    require: true,
  },
  images: {
    type: [String],
  },
});

const Product = new mongoose.model("product", productSchema);
module.exports = Product;
