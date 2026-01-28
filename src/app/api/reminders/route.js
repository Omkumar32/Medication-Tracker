import { connectDB } from "@/lib/db";
import Medicine from "@/models/Medicine";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";
import { NextResponse } from "next/server";

// Get reminders for the current user based on their role
export async function GET(req) {
  try {
    const decoded = verifyToken(req);
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const userId = decoded.userId;
    const userRole = decoded.role;
    const now = new Date();

    let medicines = [];

    if (userRole === "patient") {
      // Patients see their own medication reminders
      medicines = await Medicine.find({
        userId,
        reminderEnabled: true,
        startDate: { $lte: now },
        $or: [{ endDate: null }, { endDate: { $gte: now } }],
      }).populate("userId", "name email");
    } else if (userRole === "doctor") {
      // Doctors see reminders for all their patients
      const user = await User.findById(userId);
      medicines = await Medicine.find({
        reminderEnabled: true,
        startDate: { $lte: now },
        $or: [{ endDate: null }, { endDate: { $gte: now } }],
      })
        .populate("userId", "name email")
        .lean();

      // Filter to show only relevant patients (in production, use relatedUsers)
    } else if (userRole === "nurse" || userRole === "caregiver") {
      // Nurses and caregivers see reminders for assigned/related patients
      const user = await User.findById(userId);
      const relatedUserIds = user?.relatedUsers || [];

      if (relatedUserIds.length > 0) {
        medicines = await Medicine.find({
          userId: { $in: relatedUserIds },
          reminderEnabled: true,
          startDate: { $lte: now },
          $or: [{ endDate: null }, { endDate: { $gte: now } }],
        }).populate("userId", "name email");
      }
    }

    // Calculate upcoming reminders (within next 24 hours)
    const upcomingReminders = medicines
      .map((med) => {
        const times = med.times || [med.time].filter(Boolean);
        return times.map((time) => {
          const [hours, minutes] = time.split(":").map(Number);
          const reminderDate = new Date();
          reminderDate.setHours(hours, minutes, 0, 0);

          // If time has passed today, set for tomorrow
          if (reminderDate < now) {
            reminderDate.setDate(reminderDate.getDate() + 1);
          }

          const reminderTime = med.reminderTime ? parseInt(med.reminderTime) : 15; // default 15 minutes
          const notificationTime = new Date(reminderDate.getTime() - reminderTime * 60000);

          return {
            medicineId: med._id,
            medicineName: med.name,
            patientName: med.userId?.name || "Unknown",
            patientEmail: med.userId?.email || "",
            time: time,
            reminderTime: notificationTime,
            dosage: med.dosage,
          };
        });
      })
      .flat()
      .filter((reminder) => {
        const timeUntilReminder = reminder.reminderTime.getTime() - now.getTime();
        return timeUntilReminder > 0 && timeUntilReminder <= 24 * 60 * 60 * 1000; // Next 24 hours
      })
      .sort((a, b) => a.reminderTime.getTime() - b.reminderTime.getTime());

    return NextResponse.json({
      reminders: upcomingReminders,
      count: upcomingReminders.length,
    });
  } catch (err) {
    console.error("Error fetching reminders:", err);
    return NextResponse.json(
      { error: "Failed to fetch reminders" },
      { status: 500 }
    );
  }
}
