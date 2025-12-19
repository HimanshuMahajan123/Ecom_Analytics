import mongoose, { Schema } from "mongoose";

const orderSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    amount: {
      type: Number,
      reuired: true,
    },

    status: {
      type: String,
      enum: ["placed", "shipped", "delivered", "cancelled"],
    },

    createdAt: {
      type: Date,
      default: Date.now(),
    },
  }
  // { timestamps: true } // these are added by mongoose whenever it creates a document but in this project we are adding raw data directly
);

export const Order = mongoose.model("Order", orderSchema);
