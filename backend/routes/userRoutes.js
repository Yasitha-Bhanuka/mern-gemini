const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} = require('../controllers/userController');

// Validation rules for creating a user
const createUserValidation = [
    body('fullname').trim().notEmpty().withMessage('Full name is required').escape(),
    body('lastname').trim().notEmpty().withMessage('Last name is required').escape(),
    body('age').isInt({ min: 0 }).withMessage('Age must be a positive number'),
    body('email').isEmail().withMessage('Please include a valid email').normalizeEmail(),
    body('phone').trim().notEmpty().withMessage('Phone number is required').escape(),
];

// Validation rules for updating a user (optional fields, but valid if present)
const updateUserValidation = [
    body('fullname').optional().trim().notEmpty().withMessage('Full name cannot be empty').escape(),
    body('lastname').optional().trim().notEmpty().withMessage('Last name cannot be empty').escape(),
    body('age').optional().isInt({ min: 0 }).withMessage('Age must be a positive number'),
    body('email').optional().isEmail().withMessage('Please include a valid email').normalizeEmail(),
    body('phone').optional().trim().notEmpty().withMessage('Phone number cannot be empty').escape(),
];

router.route('/')
    .get(getUsers)
    .post(createUserValidation, createUser);

router.route('/:id')
    .get(getUserById)
    .put(updateUserValidation, updateUser)
    .delete(deleteUser);

module.exports = router;
