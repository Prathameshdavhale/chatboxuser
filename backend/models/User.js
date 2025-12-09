const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true
    },

    email: {
      type: String,
      required: true,
      unique: true
    },

    password: {
      type: String,
      required: true
    },

    department: {
      type: String,
      enum: ["hr", "it", "accounts"],
      required: true
    },

    // -------------------------------
    // PINNED CHANNELS (Array of IDs)
    // -------------------------------
    pinnedChannels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Channel",
        default: []
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
