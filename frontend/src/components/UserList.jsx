import React, { useState } from 'react';
import API from '../api';

const UserList = ({ users, loading, fetchError, fetchUsers, setUserToEdit }) => {
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState('');

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;

        setDeletingId(id);
        setDeleteError('');
        try {
            await API.delete(`/users/${id}`);
            fetchUsers();
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to delete user.';
            setDeleteError(msg);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="card">
            <h2>👥 User List</h2>

            {deleteError && <div className="alert alert-error">{deleteError}</div>}

            {loading ? (
                <div className="state-message">Loading users...</div>
            ) : fetchError ? (
                <div className="alert alert-error">{fetchError}</div>
            ) : users.length === 0 ? (
                <div className="state-message empty">No users found. Add one above!</div>
            ) : (
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Full Name</th>
                                <th>Last Name</th>
                                <th>Age</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user, index) => (
                                <tr key={user._id} className={deletingId === user._id ? 'deleting' : ''}>
                                    <td>{index + 1}</td>
                                    <td>{user.fullname}</td>
                                    <td>{user.lastname}</td>
                                    <td>{user.age}</td>
                                    <td>{user.email}</td>
                                    <td>{user.phone}</td>
                                    <td className="action-buttons">
                                        <button
                                            className="btn btn-edit"
                                            onClick={() => setUserToEdit(user)}
                                            disabled={deletingId === user._id}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-delete"
                                            onClick={() => handleDelete(user._id)}
                                            disabled={deletingId === user._id}
                                        >
                                            {deletingId === user._id ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default UserList;
