
const jwt = require('jsonwebtoken');
const User = require('./../models/User');
const bcrypt = require('bcrypt');

const register = async (req, res) => {
    try {
        console.log(process.env.JWT_SECRET);
        // 1. Get data from frontend
        console.log('Request body:', req.body);
        const { username, email, password, bio, avatarurl } = req.body;

        // 2. Validate required fields
        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'Username, email and password are required'
            });
        }

        // 3. Check whether username or email already exists
        const existingUser = await User.findOne({
            $or: [
                { username: username.toLowerCase().trim() },
                { email: email.toLowerCase().trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Username or email already exists'
            });
        }

        // 4. Create new user
        const user = new User({
            username,
            email,
            password,
            bio,
            avatarurl
        });

        // 5. Save user in MongoDB
        // Password will automatically be hashed
        // by your Mongoose pre-save middleware.
        await user.save();

        // 6. Generate JWT token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // 7. Send response
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                bio: user.bio,
                avatarurl: user.avatarurl
            }
        });

    } catch (error) {
        // Handle duplicate key errors
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Username or email already exists'
            });
        }

        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        });
    }
};

module.exports = { register };
