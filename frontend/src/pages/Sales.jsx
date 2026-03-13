import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Plus, XCircle } from 'lucide-react';

const Sales = () => {
    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ productId: '', quantity: 1 });

    const { user } = useContext(AuthContext);

    const fetchSales = async () => {
        try {
            const res = await api.get('/sales');
            setSales(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            // Fetch all products for the dropdown. Assume page = 1, size = large or no pagination if we adjust backend. 
            // For this demo, let's just fetch default list or a dedicated endpoint. 
            // Workaround: We just fetch the first page, assuming enough for now or search based.
            const res = await api.get('/products?pageNumber=1');
            setProducts(res.data.products);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSales();
        fetchProducts();
    }, []);

    const handleCancelSale = async (id) => {
        if (window.confirm('Cancel this sale? This will restore the product stock.')) {
            try {
                await api.delete(`/sales/${id}`);
                fetchSales();
            } catch (err) {
                alert(err.response?.data?.message || 'Error cancelling sale');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/sales', formData);
            setShowModal(false);
            setFormData({ productId: '', quantity: 1 });
            fetchSales();
        } catch (err) {
            alert(err.response?.data?.message || 'Error creating sale');
        }
    };

    return (
        <div>
            <div className="flex-between">
                <h1 className="page-title" style={{ marginBottom: 0 }}>Sales Tracker</h1>
                <button className="btn-primary flex-gap" style={{ width: 'auto' }} onClick={() => setShowModal(true)}>
                    <Plus size={18} /> New Sale
                </button>
            </div>

            {loading ? <p>Loading...</p> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Total Price</th>
                                <th>Status</th>
                                <th>Staff</th>
                                <th>Date</th>
                                {user?.role === 'Admin' && <th>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map(s => (
                                <tr key={s._id}>
                                    <td>{s.product?.name || 'Unknown'}</td>
                                    <td>{s.quantity}</td>
                                    <td>${s.totalPrice.toFixed(2)}</td>
                                    <td>
                                        <span className={`badge ${s.status === 'Cancelled' ? 'low-stock' : 'in-stock'}`}>
                                            {s.status}
                                        </span>
                                    </td>
                                    <td>{s.staff?.name}</td>
                                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                                    {user?.role === 'Admin' && (
                                        <td>
                                            {s.status !== 'Cancelled' && (
                                                <button onClick={() => handleCancelSale(s._id)} style={{ color: '#f87171' }} title="Cancel Sale">
                                                    <XCircle size={18} />
                                                </button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {sales.length === 0 && (
                                <tr>
                                    <td colSpan={user?.role === 'Admin' ? 7 : 6} style={{ textAlign: 'center' }}>No sales found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Record New Sale</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Select Product</label>
                                <select required value={formData.productId} onChange={(e) => setFormData({ ...formData, productId: e.target.value })}>
                                    <option value="">-- Choose Product --</option>
                                    {products.filter(p => p.stockQuantity > 0).map(p => (
                                        <option key={p._id} value={p._id}>{p.name} (Stock: {p.stockQuantity} - ${p.price})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Quantity</label>
                                <input type="number" required min="1" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} />
                            </div>
                            <button type="submit" className="btn-primary">Complete Sale</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sales;
