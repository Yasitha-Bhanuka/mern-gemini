import React, { useState, useEffect } from 'react';
import API from '../api';

const initialForm = {
    fullname: '',
    lastname: '',
    age: '',
    email: '',
    phone: ''
};

// Client-side validation rules
const validate = (data) => {
    const errors = {};
    if (!data.fullname.trim()) errors.fullname = 'Full name is required.';
    if (!data.lastname.trim()) errors.lastname = 'Last name is required.';
    if (!data.age && data.age !== 0) {
        errors.age = 'Age is required.';
    } else if (isNaN(data.age) || Number(data.age) < 0) {
        errors.age = 'Age must be a positive number.';
    }
    if (!data.email.trim()) {
        errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.email = 'Please enter a valid email address.';
    }
    if (!data.phone.trim()) errors.phone = 'Phone number is required.';
    return errors;
};

const UserForm = ({ fetchUsers, userToEdit, setUserToEdit }) => {
    const [formData, setFormData] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (userToEdit) {
            setFormData({
                fullname: userToEdit.fullname || '',
                lastname: userToEdit.lastname || '',
                age: userToEdit.age || '',
                email: userToEdit.email || '',
                phone: userToEdit.phone || '',
            });
        } else {
            setFormData(initialForm);
        }
        setErrors({});
        setApiError('');
        setSuccess('');
    }, [userToEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear field error on change
        setErrors((prev) => ({ ...prev, [name]: '' }));
        setApiError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccess('');
        setApiError('');

        const validationErrors = validate(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            if (userToEdit) {
                await API.put(`/users/${userToEdit._id}`, formData);
                setSuccess('User updated successfully!');
                setUserToEdit(null);
            } else {
                await API.post('/users', formData);
                setSuccess('User created successfully!');
                setFormData(initialForm);
            }
            fetchUsers();
        } catch (err) {
            const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
            setApiError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setUserToEdit(null);
        setFormData(initialForm);
        setErrors({});
        setApiError('');
        setSuccess('');
    };

    return (
        <div className="card">
            <h2>{userToEdit ? '✏️ Edit User' : '➕ Add User'}</h2>

            {success && <div className="alert alert-success">{success}</div>}
            {apiError && <div className="alert alert-error">{apiError}</div>}

            <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                    <label htmlFor="fullname">Full Name</label>
                    <input
                        id="fullname"
                        type="text"
                        name="fullname"
                        placeholder="e.g. John"
                        value={formData.fullname}
                        onChange={handleChange}
                        className={errors.fullname ? 'input-error' : ''}
                        disabled={loading}
                    />
                    {errors.fullname && <span className="error-text">{errors.fullname}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="lastname">Last Name</label>
                    <input
                        id="lastname"
                        type="text"
                        name="lastname"
                        placeholder="e.g. Doe"
                        value={formData.lastname}
                        onChange={handleChange}
                        className={errors.lastname ? 'input-error' : ''}
                        disabled={loading}
                    />
                    {errors.lastname && <span className="error-text">{errors.lastname}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="age">Age</label>
                    <input
                        id="age"
                        type="number"
                        name="age"
                        placeholder="e.g. 30"
                        value={formData.age}
                        onChange={handleChange}
                        className={errors.age ? 'input-error' : ''}
                        disabled={loading}
                        min="0"
                    />
                    {errors.age && <span className="error-text">{errors.age}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        placeholder="e.g. john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className={errors.email ? 'input-error' : ''}
                        disabled={loading}
                    />
                    {errors.email && <span className="error-text">{errors.email}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="phone">Phone</label>
                    <input
                        id="phone"
                        type="text"
                        name="phone"
                        placeholder="e.g. +1 234 567 8900"
                        value={formData.phone}
                        onChange={handleChange}
                        className={errors.phone ? 'input-error' : ''}
                        disabled={loading}
                    />
                    {errors.phone && <span className="error-text">{errors.phone}</span>}
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Saving...' : userToEdit ? 'Update User' : 'Add User'}
                    </button>
                    {userToEdit && (
                        <button type="button" className="btn btn-secondary" onClick={handleCancel} disabled={loading}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default UserForm;
