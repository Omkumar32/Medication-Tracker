import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    phone: String,
    role: {
      type: String,
      enum: ["patient", "doctor", "nurse", "caregiver"],
      default: "patient",
    },
    // For caregivers/nurses: patients they care for
    // For doctors: optional specialization
    relatedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    specialization: String, // For doctors
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
