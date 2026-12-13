
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [4, 'Username must be at least 4 characters'],
        lowercase: true
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
       
        minlength: [4, 'Password must be at least 4 characters']
    },

    bio: {
        type: String,
        maxlength: [150, 'Bio cannot exceed 150 characters'],
        default: ''
    },

    avatarurl: {
        type: String,
        default: ''
    }

}, { timestamps: true });


// PASSWORD HASHING MIDDLEWARE
userSchema.pre('save', async function () {

    // Only hash password when it is modified
    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);

    this.password = await bcrypt.hash(this.password, salt);
});


// PASSWORD COMPARISON METHOD
userSchema.methods.comparePassword = async function (enteredPassword) {

    return await bcrypt.compare(enteredPassword, this.password);

};


const User = mongoose.model('User', userSchema);

module.exports = User;
