import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="auth-container">
            <div className="auth-card" style={{ textAlign: 'center' }}>
                <h1 className="auth-title">Welcome to Smart IMS</h1>
                <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                    Manage your inventory, track sales, and generate reports intuitively.
                </p>
                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                    <Link to="/login" className="btn-primary">
                        Login
                    </Link>
                    <Link to="/register" className="btn-primary" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                        Register
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Home;
