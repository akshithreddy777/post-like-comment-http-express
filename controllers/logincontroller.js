const jwt=require('jsonwebtoken');
const User=require('./../models/User');
const bcrypt=require('bcrypt');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;console.log(email,password);
    

    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
   console.log(user.password);
    // Compare the provided password with the hashed password
    const isMatch = await bcrypt.compare(password, user.password);
     console.log(isMatch);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate a JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { login };