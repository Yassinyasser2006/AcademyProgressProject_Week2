import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.post("/api/register", async (req, res) => {
  try {
    const { fullName, email, universityId, role, department, password } = req.body;

    if (!fullName || !email || !universityId || !password) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    if (role === "Student" && !department) {
      return res.status(400).json({ message: "Department is required for students" });
    }

    const user = await User.create({
      fullName,
      email,
      universityId,
      role,
      department,
      password
    });

    const userData = user.toObject();
    delete userData.password;

    res.status(201).json(userData);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email or University ID already exists" });
    }
    res.status(400).json({ message: error.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const userData = user.toObject();
    delete userData.password;

    res.status(200).json(userData);
  } catch (error) {
    res.status(500).json({ message: "Server error during login" });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Invalid user ID" });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users" });
  }
});

/* This is added */
app.post("/api/reviews", async (req, res) => {
  try {
    const { studentId, review } = req.body;

    if (!review || !review.trim()) {
      return res.status(400).json({
        message: "Review cannot be empty.",
      });
    }

    const student = await User.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (student.role !== "Student") {
      return res.status(400).json({
        message: "Only students can submit advising reviews.",
      });
    }

    student.studentReviews.push({
      review: review.trim(),
    });

    await student.save();

    res.status(201).json({
      message: `Review sent to ${student.assignedAdvisor} successfully.`,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error while submitting review.",
    });
  }
});

/* This is added */
app.patch("/api/users/:id/courses/:courseCode", async (req, res) => {
  try {
    const { id, courseCode } = req.params;
    const { field, value } = req.body;

    if (!["attendance", "grade"].includes(field)) {
      return res.status(400).json({
        message: "Only attendance and grade can be updated.",
      });
    }

    const student = await User.findById(id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (student.role !== "Student") {
      return res.status(400).json({
        message: "User is not a student.",
      });
    }

    const course = student.courses.find((item) => item.course === courseCode);

    if (!course) {
      return res.status(404).json({
        message: "Course not found for this student.",
      });
    }

    if (field === "attendance") {
      const attendance = Number(String(value).trim().replace(/%$/, ""));

      if (!Number.isFinite(attendance) || attendance < 0 || attendance > 100) {
        return res.status(400).json({
          message: "Attendance must be between 0 and 100.",
        });
      }

      course.attendance = `${attendance}%`;
    } else {
      course.grade = value;
    }

    student.markModified("courses");
    await student.save();

    res.status(200).json({
      message: "Student record updated successfully.",
      course,
    });
  } catch (error) {
    console.error("Course update error:", error);
    res.status(500).json({
      message: "Error updating student record.",
    });
  }
});

/* This is added */
app.get("/api/test", (req, res) => {
  res.send("Backend is running the latest version!");
});

/* This is added */
app.patch("/api/users/:id/registration", async (req, res) => {
  try {
    const { id } = req.params;
    const { selectedCourses } = req.body;

    if (!Array.isArray(selectedCourses)) {
      return res.status(400).json({
        message: "Invalid selected courses.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    user.selectedCourses = selectedCourses;
    user.registrationFinalized = true;

    await user.save();

    res.status(200).json({
      message: "Registration finalized successfully.",
      selectedCourses: user.selectedCourses,
      registrationFinalized: user.registrationFinalized,
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Error finalizing registration.",
    });
  }
});

/* This is added */
app.delete("/api/users/:id/courses/:courseCode", async (req, res) => {
  try {
    const { id, courseCode } = req.params;

    const student = await User.findById(id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (student.role !== "Student") {
      return res.status(400).json({
        message: "Only students can delete their courses.",
      });
    }

    // Remove the course from the student's registered courses
    student.selectedCourses = student.selectedCourses.filter(
      (code) => code !== courseCode,
    );

    // Remove the course record as well
    student.courses = student.courses.filter(
      (course) => course.course !== courseCode,
    );

    student.markModified("courses");

    await student.save();

    res.status(200).json({
      message: "Course deleted successfully.",
      selectedCourses: student.selectedCourses,
    });
  } catch (error) {
    console.error("Course deletion error:", error);

    res.status(500).json({
      message: "Error deleting course.",
    });
  }
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
