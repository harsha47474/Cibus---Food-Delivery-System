import express from "express";
import User from "../models/user.model.js";

const signup = async (req, res) => {
    try {

        // 1. Validate the request body
        // 2. check if user already exists
        // 3. check password ka length and mobile number ka length
        // 4. Hash the password using bcrypt and then create a user
        // 5. create a token
        // 6. store it in cookie
        // 7. send the response
        const { name, email, password, mobile } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        if (mobile.length !== 10) {
            return res.status(400).json({ message: "Mobile number must be 10 digits" });
        }

        const hashedPassword = await bcrypt.hash(password, 20);

        const newUser = await User.create({
            fullName: name,
            email,
            password: hashedPassword,
            mobile
        });

        const token = generateToken(newUser._id, newUser.role);

        res.cookie("token", token, {
            secure: false, // set to true in production
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            sameSite: "strict"
        })

        res.status(201).json({ message: "User created successfully", user: newUser });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}


const signin = async (req, res) => {
    try{
        // 1. same as the above function 
        // 2. fetch email and password from req.body
        // 3. check if the user exists or not
        // 4. if user exists, compare the password with the hashed password in the database
        // 5. if password matches, create a token and store it in cookie
        // 6. return the success response with the user data
        const {email, password} = req.body;

        const existingUser = await User.findOne({ email });

        if (!existingUser) {
            return res.status(400).json({ message: "User does not exist" });
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);

        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid password" });
        }

        const token = generateToken(existingUser._id, existingUser.role);

        res.cookie("token", token, {
            secure: false, // set to true in production
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            sameSite: "strict"
        })

        res.status(201).json({ message: "User signed in successfully", user: existingUser });
    } catch(error){
        res.status(500).json({ message: "Internal server error" })
    }
}

const signout = async (req, res) => {
    try{
        res.clearCookie("token");
        return res.status(200).json({message: "User logged out successfully"})
    }catch(error){
        return res.status(500).json({message:"Internal Server Error"});
    }
}