const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const twilio = require("twilio");
const dotenv = require("dotenv");
const mysql = require("mysql2");

// Load environment variables
dotenv.config({ path: "./.env" });

// MySQL Connection
const db = mysql.createConnection({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASS,
  database: process.env.DATABASE,
  port: process.env.DATABASE_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

db.connect((err) => {
  if (err) {
    console.log("❌ MySQL Connection Error:", err);
  } else {
    console.log("✅ MySQL connection success");
  }
});

// Twilio Client
const client = new twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Home Page
router.get("/", (req, res) => {
  res.render("index", { message: null });
});

// About Page
router.get("/about", (req, res) => {
  res.render("about");
});

// Handle Enquiry Form
router.post("/send-enquiry", async (req, res) => {
  const { name, email, phone, message } = req.body;

  // Step 1️⃣: Save enquiry details to MySQL
  const sql = "INSERT INTO enquiries (name, email, phone, message, created_at) VALUES (?, ?, ?, ?, NOW())";
  db.query(sql, [name, email, phone, message], async (err, result) => {
    if (err) {
      console.error("❌ Database Insert Error:", err);
      return res.render("index", { message: "❌ Failed to save enquiry. Try again." });
    }

    console.log("✅ Enquiry saved to DB with ID:", result.insertId);

    try {
      // Step 2️⃣: Send Email Notification
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: `New Enquiry from ${name}`,
        text: `📩 You received a new enquiry!\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message}`,
      };

      await transporter.sendMail(mailOptions);
      console.log("📧 Email sent successfully");

      // Step 3️⃣: Send WhatsApp Notification
      await client.messages.create({
        from: process.env.TWILIO_WHATSAPP_FROM,
        to: process.env.TWILIO_WHATSAPP_TO,
        body: `🏗️ New Enquiry Received!\n\nName: ${name}\nPhone: ${phone}\nMessage: ${message}`,
      });

      console.log("💬 WhatsApp message sent successfully");

      // Step 4️⃣: Send Response to User
      res.render("index", { message: "✅ Enquiry saved and notification sent successfully!" });
    } catch (error) {
      console.error("❌ Notification Error:", error);
      res.render("index", { message: "❌ Enquiry saved, but failed to send notifications." });
    }
  });
});



module.exports = router;
