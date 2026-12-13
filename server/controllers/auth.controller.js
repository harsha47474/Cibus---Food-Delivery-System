import express from "express";
import User from "../models/user.models.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/token.js";
import { sendOtpMail } from "../utils/mail.js";

export const signup = async (req, res) => {
  try {
    // 1. Validate the request body
    // 2. check if user already exists
    // 3. check password ka length and mobile number ka length
    // 4. Hash the password using bcrypt and then create a user
    // 5. create a token
    // 6. store it in cookie
    // 7. send the response
    const { fullName, email, password, mobile } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    if (mobile.length < 10) {
      return res
        .status(400)
        .json({ message: "Mobile number must be 10 digits" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      fullName: fullName,
      email,
      password: hashedPassword,
      mobile,
    });

    const token = generateToken(newUser._id, newUser.role);

    res.cookie("token", token, {
      secure: false, // set to true in production
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: "strict",
    });

    res
      .status(201)
      .json({ message: "User created successfully", user: newUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const signin = async (req, res) => {
  try {
    // 1. same as the above function
    // 2. fetch email and password from req.body
    // 3. check if the user exists or not
    // 4. if user exists, compare the password with the hashed password in the database
    // 5. if password matches, create a token and store it in cookie
    // 6. return the success response with the user data
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      return res.status(400).json({ message: "User does not exist" });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = generateToken(existingUser._id, existingUser.role);

    res.cookie("token", token, {
      secure: false, // set to true in production
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: "strict",
    });

    res
      .status(201)
      .json({ message: "User signed in successfully", user: existingUser });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const signout = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Reset otp controllers goes here

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    let user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User doesn't exist" });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    user.otp = otp;
    user.otpExpiry = Date.now() + 5 * 60 * 1000;
    user.isOtpVerified = false;
    await user.save();

    await sendOtpMail(email, otp);
    return res.status(200).json({ message: "Otp sent successfully" });
  } catch (error) {
    return res.status(500).json({ message: `Send otp error ${error.message}` });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    let user = await User.findOne({ email });

    if (!user || user.otp != otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "Invalid email/ otp expired" });
    }

    user.otp = undefined;
    user.otpExpiry = undefined;
    user.isOtpVerified = true;
    await user.save();

    return res.status(200).json({ message: "Otp verified successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Internal Server error ${error.message}` });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message:
          "Valid email and a password of at least 8 characters are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.isOtpVerified) {
      return res
        .status(400)
        .json({ message: "Invalid or unverified reset request" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    user.password = hashedPassword;
    user.isOtpVerified = false;
    await user.save();

    return res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Internal Server Error: ${error.message}` });
  }
};

// google authentication controllers

export const googleAuth = async (req, res) => {
  //1. check if the user exists or not
  //2. if the user does not exist then only create a new user
  //3. create a token like the other functions
  //4. pass the token to cookie
  try {
    const { fullName, email, phone, role } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      const user = await User.create({
        fullName,
        email,
        mobile: phone,
        role,
      });
    }

    const token = generateToken(user._id, user.role);

    res.cookie("token", token, {
      secure: false, // set to true in production
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: "strict",
    });

    return res.status(200).json({ message: "User created successfully" });
  } catch (error) {
    return (
      res.status(500),
      json({ message: `Internal Error ${error.message}` })
    );
  }
};
