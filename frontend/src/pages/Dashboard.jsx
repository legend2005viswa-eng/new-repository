import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Package, TrendingUp, AlertTriangle, Activity } from 'lucide-react';

const Dashboard = () => {
    const [data, setData] = useState({
        totalProductsCount: 0,
        todaysSalesTotal: 0,
        lowStockCount: 0,
        lowStockProducts: [],
        recentSales: []
    });
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await api.get('/dashboard');
                setData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) return <div>Loading dashboard...</div>;

    return (
        <div>
            <h1 className="page-title">Dashboard Overview</h1>

            <div className="dash-grid">
                <div className="dash-card">
                    <div className="dash-icon blue">
                        <Package />
                    </div>
                    <div className="dash-info">
                        <h3>Total Products</h3>
                        <p>{data.totalProductsCount}</p>
                    </div>
                </div>
                <div className="dash-card">
                    <div className="dash-icon green">
                        <TrendingUp />
                    </div>
                    <div className="dash-info">
                        <h3>Today's Sales</h3>
                        <p>${data.todaysSalesTotal.toFixed(2)}</p>
                    </div>
                </div>
                <div className="dash-card">
                    <div className="dash-icon red">
                        <AlertTriangle />
                    </div>
                    <div className="dash-info">
                        <h3>Low Stock Alerts</h3>
                        <p>{data.lowStockCount}</p>
                    </div>
                </div>
            </div>

            <div className="dash-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="table-container">
                    <h2 style={{ padding: '1.5rem 1rem 0', fontSize: '1.25rem' }}>Low Stock Products</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.lowStockProducts.map(p => (
                                <tr key={p._id}>
                                    <td>{p.name}</td>
                                    <td>{p.category?.name}</td>
                                    <td>
                                        <span className="badge low-stock">{p.stockQuantity}</span>
                                    </td>
                                </tr>
                            ))}
                            {data.lowStockProducts.length === 0 && (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center' }}>No low stock alerts!</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="table-container">
                    <h2 style={{ padding: '1.5rem 1rem 0', fontSize: '1.25rem' }}>Recent Sales</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.recentSales.map(s => (
                                <tr key={s._id}>
                                    <td>{s.product?.name}</td>
                                    <td>{s.quantity}</td>
                                    <td>${s.totalPrice.toFixed(2)}</td>
                                </tr>
                            ))}
                            {data.recentSales.length === 0 && (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center' }}>No recent sales.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
