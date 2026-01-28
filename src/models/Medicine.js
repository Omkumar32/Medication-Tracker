import mongoose from "mongoose";

const MedicineSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: String,
    dosage: String,
    frequency: String,
    time: String,
    times: [String], // Multiple times for daily medications
    startDate: Date,
    endDate: Date,
    // Reminder notification fields
    reminderEnabled: { type: Boolean, default: true },
    reminderTime: String, // Time before medication (e.g., "15" minutes)
    lastReminderSent: Date,
    nextReminderTime: Date,
    // Status tracking
    adherenceHistory: [
      {
        date: Date,
        taken: Boolean,
        takenAt: Date,
        notes: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Medicine ||
  mongoose.model("Medicine", MedicineSchema);
