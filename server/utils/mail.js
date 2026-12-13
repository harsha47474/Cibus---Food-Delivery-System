import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendOtpMail = async (to, otp) => {
  try {
    const info = await transporter.sendMail({
      from: `"Cibus Support" <${process.env.SMTP_USER}>`,
      to,
      subject: "Your Cibus Verification Code",

      text: `Your OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,

      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 30px; border: 1px solid #DCE7D9; border-radius: 10px;">

          <h2 style="color: #15803D; margin-bottom: 10px;">
            Cibus
          </h2>

          <h3 style="color: #1C1917;">
            Verify your email address
          </h3>

          <p style="color: #57534E; font-size: 14px; line-height: 1.6;">
            Use the verification code below to continue with your password reset.
          </p>

          <div style="background: #F7F9F5; padding: 18px; text-align: center; border-radius: 8px; margin: 25px 0;">
            <h1 style="color: #15803D; letter-spacing: 8px; margin: 0;">
              ${otp}
            </h1>
          </div>

          <p style="color: #78716C; font-size: 13px;">
            This OTP is valid for <b>5 minutes</b>.
            Please do not share it with anyone.
          </p>

          <hr style="border: none; border-top: 1px solid #DCE7D9; margin: 25px 0;" />

          <p style="color: #A8A29E; font-size: 12px; text-align: center;">
            If you didn't request this code, you can safely ignore this email.
          </p>

        </div>
      `,
    });

    console.log("OTP email sent:", info.messageId);

    return true;
  } catch (err) {
    console.error("Error while sending OTP email:", err);
    return false;
  }
};
