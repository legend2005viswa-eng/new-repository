import { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Package, Tags, ShoppingCart, FileText, User, LogOut } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <Package color="#3b82f6" size={28} />
                IMS Pro
            </div>
            <div className="nav-links">
                <NavLink to="/dashboard" className={({ isActive }) => `flex-gap nav-link ${isActive ? 'active' : ''}`}>
                    <LayoutDashboard size={18} /> Dashboard
                </NavLink>
                <NavLink to="/products" className={({ isActive }) => `flex-gap nav-link ${isActive ? 'active' : ''}`}>
                    <Package size={18} /> Products
                </NavLink>
                {user?.role === 'Admin' && (
                    <NavLink to="/categories" className={({ isActive }) => `flex-gap nav-link ${isActive ? 'active' : ''}`}>
                        <Tags size={18} /> Categories
                    </NavLink>
                )}
                <NavLink to="/sales" className={({ isActive }) => `flex-gap nav-link ${isActive ? 'active' : ''}`}>
                    <ShoppingCart size={18} /> Sales
                </NavLink>
                {user?.role === 'Admin' && (
                    <NavLink to="/reports" className={({ isActive }) => `flex-gap nav-link ${isActive ? 'active' : ''}`}>
                        <FileText size={18} /> Reports
                    </NavLink>
                )}
            </div>
            <div className="nav-user">
                <NavLink to="/profile" className={({ isActive }) => `flex-gap nav-link ${isActive ? 'active' : ''}`}>
                    <User size={18} /> {user?.name}
                </NavLink>
                <button className="flex-gap nav-link" onClick={handleLogout} style={{ color: '#f87171' }}>
                    <LogOut size={18} /> Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
