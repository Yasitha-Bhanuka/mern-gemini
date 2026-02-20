import { useState, useEffect, useCallback } from 'react';
import './App.css';
import API from './api';
import UserForm from './components/UserForm';
import UserList from './components/UserList';

function App() {
  const [users, setUsers] = useState([]);
  const [userToEdit, setUserToEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const response = await API.get('/users');
      setUsers(response.data);
    } catch (err) {
      setFetchError(err.response?.data?.message || 'Failed to load users. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <>
      <header className="app-header">
        <h1>🧑‍💼 User Management System</h1>
        <p className="subtitle">Create, read, update and delete users</p>
      </header>
      <div className="container">
        <UserForm
          fetchUsers={fetchUsers}
          userToEdit={userToEdit}
          setUserToEdit={setUserToEdit}
        />
        <UserList
          users={users}
          loading={loading}
          fetchError={fetchError}
          fetchUsers={fetchUsers}
          setUserToEdit={setUserToEdit}
        />
      </div>
    </>
  );
}

export default App;
