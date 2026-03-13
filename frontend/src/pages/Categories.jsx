import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit, Trash2 } from 'lucide-react';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '' });

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleEdit = (cat) => {
        setEditingId(cat._id);
        setFormData({ name: cat.name, description: cat.description || '' });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this category? Ensure no products are using it.')) {
            try {
                await api.delete(`/categories/${id}`);
                fetchCategories();
            } catch (err) {
                alert(err.response?.data?.message || 'Error deleting');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/categories/${editingId}`, formData);
            } else {
                await api.post('/categories', formData);
            }
            setShowModal(false);
            setEditingId(null);
            setFormData({ name: '', description: '' });
            fetchCategories();
        } catch (err) {
            alert(err.response?.data?.message || 'Error saving category');
        }
    };

    return (
        <div>
            <div className="flex-between">
                <h1 className="page-title" style={{ marginBottom: 0 }}>Categories</h1>
                <button className="btn-primary flex-gap" style={{ width: 'auto' }} onClick={() => {
                    setEditingId(null);
                    setFormData({ name: '', description: '' });
                    setShowModal(true);
                }}>
                    <Plus size={18} /> Add Category
                </button>
            </div>

            {loading ? <p>Loading...</p> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Category Name</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map(c => (
                                <tr key={c._id}>
                                    <td>{c.name}</td>
                                    <td>{c.description || '-'}</td>
                                    <td>
                                        <div className="flex-gap">
                                            <button onClick={() => handleEdit(c)} style={{ color: '#60a5fa' }}><Edit size={18} /></button>
                                            <button onClick={() => handleDelete(c._id)} style={{ color: '#f87171' }}><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {categories.length === 0 && (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center' }}>No categories found.</td>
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
                            <h2>{editingId ? 'Edit Category' : 'Add Category'}</h2>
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
                            <button type="submit" className="btn-primary">Save Category</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Categories;
