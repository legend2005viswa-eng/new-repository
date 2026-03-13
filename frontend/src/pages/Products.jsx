import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Plus, Edit, Trash2 } from 'lucide-react';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [keyword, setKeyword] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [loading, setLoading] = useState(true);

    const { user } = useContext(AuthContext);

    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', price: '', stockQuantity: '', category: '' });

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products', {
                params: { pageNumber: page, keyword, category: categoryFilter, minPrice, maxPrice }
            });
            setProducts(res.data.products);
            setPage(res.data.page);
            setPages(res.data.pages);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line
    }, [page, keyword, categoryFilter, minPrice, maxPrice]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleEdit = (product) => {
        setEditingId(product._id);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            stockQuantity: product.stockQuantity,
            category: product.category._id
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await api.delete(`/products/${id}`);
                fetchProducts();
            } catch (err) {
                alert(err.response?.data?.message || 'Error deleting');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/products/${editingId}`, formData);
            } else {
                await api.post('/products', formData);
            }
            setShowModal(false);
            setEditingId(null);
            setFormData({ name: '', description: '', price: '', stockQuantity: '', category: '' });
            fetchProducts();
        } catch (err) {
            alert(err.response?.data?.message || 'Error saving product');
        }
    };

    return (
        <div>
            <div className="flex-between">
                <h1 className="page-title" style={{ marginBottom: 0 }}>Products</h1>
                {user?.role === 'Admin' && (
                    <button className="btn-primary flex-gap" style={{ width: 'auto' }} onClick={() => {
                        setEditingId(null);
                        setFormData({ name: '', description: '', price: '', stockQuantity: '', category: '' });
                        setShowModal(true);
                    }}>
                        <Plus size={18} /> Add Product
                    </button>
                )}
            </div>

            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search items..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                />
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <input
                    type="number"
                    placeholder="Min Price"
                    value={minPrice}
                    style={{ maxWidth: '120px' }}
                    onChange={(e) => setMinPrice(e.target.value)}
                />
                <input
                    type="number"
                    placeholder="Max Price"
                    value={maxPrice}
                    style={{ maxWidth: '120px' }}
                    onChange={(e) => setMaxPrice(e.target.value)}
                />
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    {user?.role === 'Admin' && <th>Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(p => (
                                    <tr key={p._id}>
                                        <td>{p.name}</td>
                                        <td>{p.category?.name}</td>
                                        <td>${p.price.toFixed(2)}</td>
                                        <td>
                                            <span className={`badge ${p.stockQuantity < 10 ? 'low-stock' : 'in-stock'}`}>
                                                {p.stockQuantity}
                                            </span>
                                        </td>
                                        {user?.role === 'Admin' && (
                                            <td>
                                                <div className="flex-gap">
                                                    <button onClick={() => handleEdit(p)} style={{ color: '#60a5fa' }}><Edit size={18} /></button>
                                                    <button onClick={() => handleDelete(p._id)} style={{ color: '#f87171' }}><Trash2 size={18} /></button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {products.length === 0 && (
                                    <tr>
                                        <td colSpan={user?.role === 'Admin' ? 5 : 4} style={{ textAlign: 'center' }}>No products found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {pages > 1 && (
                        <div className="pagination">
                            {[...Array(pages).keys()].map(x => (
                                <button
                                    key={x + 1}
                                    className={`page-btn ${x + 1 === page ? 'active' : ''}`}
                                    onClick={() => setPage(x + 1)}
                                >
                                    {x + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Name</label>
                                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select required value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                                    <option value="">Select Category</option>
                                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="flex-gap">
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Price</label>
                                    <input type="number" required min="0" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Stock Quantity</label>
                                    <input type="number" required min="0" value={formData.stockQuantity} onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })} />
                                </div>
                            </div>
                            <button type="submit" className="btn-primary">Save Product</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;
