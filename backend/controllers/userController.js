const asyncHandler = require('express-async-handler');
const { validationResult } = require('express-validator');
const User = require('../models/userModel');

// @desc    Get users
// @route   GET /users
// @access  Public
const getUsers = asyncHandler(async (req, res) => {
    // SECURITY: Returning all users. Ensure this is intended for public access.
    // In a real app, implement pagination and filtering to prevent DoS.
    const users = await User.find().select('-__v'); // Exclude version key
    res.status(200).json(users);
});

// @desc    Get user by ID
// @route   GET /users/:id
// @access  Public
const getUserById = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }
    res.status(200).json(user);
});

// @desc    Create user
// @route   POST /users
// @access  Public
const createUser = asyncHandler(async (req, res) => {
    // Validate input using express-validator results
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400);
        // SECURITY: Return specific validation errors to help the client
        // but avoid leaking internal implementation details.
        throw new Error(errors.array().map(err => err.msg).join(', '));
    }

    const { fullname, lastname, age, email, phone } = req.body;

    // Check if user exists (Duplicate Email Prevention)
    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({
        fullname,
        lastname,
        age,
        email,
        phone
    });

    if (user) {
        // HTTP 201 Created
        res.status(201).json({
            _id: user.id,
            fullname: user.fullname,
            lastname: user.lastname,
            age: user.age,
            email: user.email,
            phone: user.phone,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Update user
// @route   PUT /users/:id
// @access  Public
const updateUser = asyncHandler(async (req, res) => {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400);
        throw new Error(errors.array().map(err => err.msg).join(', '));
    }

    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    // Check if email is being updated and if it's already taken by another user
    if (req.body.email && req.body.email !== user.email) {
        const emailExists = await User.findOne({ email: req.body.email });
        if (emailExists) {
            res.status(400);
            throw new Error('Email already in use');
        }
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true, // Mongoose validation
    }).select('-__v');

    res.status(200).json(updatedUser);
});

// @desc    Delete user
// @route   DELETE /users/:id
// @access  Public
const deleteUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    await user.deleteOne();

    res.status(200).json({ id: req.params.id });
});

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
};
