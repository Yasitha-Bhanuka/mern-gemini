const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    fullname: {
        type: String,
        required: [true, 'Please add a fullname']
    },
    lastname: {
        type: String,
        required: [true, 'Please add a lastname']
    },
    age: {
        type: Number,
        required: [true, 'Please add an age']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
