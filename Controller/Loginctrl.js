// File: Controller/Loginctrl.js

const Teacher = require("../Model/teacherModel.js");
const bcrypt = require('bcryptjs');
const jwt = require("jsonwebtoken");
const dotenv = require('dotenv');

dotenv.config();

const LoginCtrl = async (req, res) => {
  console.log(req.body)
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide both email and password" });
    }

    // Find user by email in the Teacher model
    const user = await Teacher.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    // Check if password matches
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "Invalid password" });
    }

    // Generate JWT token
    const secret = process.env.SECERATE_KEY;
    const token = jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn: "1h" });
    
    const role = user.role;

    res.status(200).json({ 
      success: true, 
      message: "Login successful",  
      token, 
      role, 
      user: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
      
      }
    });
  } catch (error) {
    console.error("Login error:", error.message); 
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Sirf function ko export karna hai
module.exports = LoginCtrl;