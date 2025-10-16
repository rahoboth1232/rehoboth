import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import bodyParser from "body-parser";

dotenv.config();
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS exists:", !!process.env.EMAIL_PASS);

const app = express();
const port = process.env.PORT || 5000;


app.use(cors());
app.use(bodyParser.json());


app.post("/contact", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: "Please provide name, email, and message",
    });
  }
  let transporter;
  try {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });


    await transporter.verify();
    console.log(" Gmail SMTP connected successfully");
  } catch (error) {
    console.warn(" Gmail connection failed, using Ethereal test account...");
    const testAccount = await nodemailer.createTestAccount();

    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    console.log(" Using Ethereal account:", testAccount.user);
  }

  // Email content
  const mailOptions = {
    from: email,
    to: process.env.EMAIL_USER ,
    subject: ` New message from ${name}`,
    text: `
      You have a new contact form submission:
      Name: ${name}
      Email: ${email}
      Message: ${message}
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(" Email sent successfully!");

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) console.log("🔗 Preview URL:", previewUrl);

    res.status(200).json({
      success: true,
      message: "Email sent successfully!",
      previewURL: previewUrl || null,
    });
  } catch (error) {
    console.error(" Error sending email:", error);
    res.status(500).json({
      success: false,
      message: "Email sending failed.",
    });
  }
});

app.listen(port, () => {
  console.log(` Server running on port ${port}`);
});
