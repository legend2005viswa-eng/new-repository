import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Profile = () => {
    const { user, setUser } = useContext(AuthContext);
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setName(user.name);
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const res = await api.put('/auth/profile', { name, password });
            setUser(res.data);
            localStorage.setItem('userInfo', JSON.stringify(res.data));
            setMessage('Profile updated successfully');
            setPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Error updating profile');
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h1 className="page-title">My Profile</h1>
            <div className="auth-card" style={{ maxWidth: '100%', margin: 0 }}>
                {message && <div className="alert alert-success">{message}</div>}
                {error && <div className="alert alert-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input type="email" value={user?.email || ''} disabled style={{ opacity: 0.7 }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Role</label>
                        <input type="text" value={user?.role || ''} disabled style={{ opacity: 0.7 }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">New Password (leave blank to keep current)</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-primary">Update Profile</button>
                </form>
            </div>
        </div>
    );
};

export default Profile;
