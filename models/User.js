let mongoose = require("mongoose");

let userSchema = new mongoose.Schema({
  imageUrl: String,
  public_id: String,
});

module.exports = mongoose.model("User", userSchema);
