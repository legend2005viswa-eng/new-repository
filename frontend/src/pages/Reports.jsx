import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Download } from 'lucide-react';

const Reports = () => {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await api.get('/dashboard/reports', {
                params: { from: fromDate, to: toDate }
            });
            setSales(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
        // eslint-disable-next-line
    }, [fromDate, toDate]);

    const downloadCSV = () => {
        const csvRows = [];
        const headers = ['Date', 'Product', 'Quantity', 'Total Price', 'Staff'];
        csvRows.push(headers.join(','));

        for (const sale of sales) {
            const values = [
                new Date(sale.createdAt).toLocaleDateString(),
                `"${sale.product?.name || 'Unknown'}"`,
                sale.quantity,
                sale.totalPrice,
                `"${sale.staff?.name}"`
            ];
            csvRows.push(values.join(','));
        }

        const csvData = csvRows.join('\n');
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `sales_report_${new Date().getTime()}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div>
            <div className="flex-between">
                <h1 className="page-title" style={{ marginBottom: 0 }}>Sales Reports</h1>
                <button className="btn-primary flex-gap" style={{ width: 'auto', backgroundColor: '#10b981' }} onClick={downloadCSV}>
                    <Download size={18} /> Export CSV
                </button>
            </div>

            <div className="search-bar">
                <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                />
                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                />
                <button className="page-btn active" onClick={fetchReports}>Apply Filters</button>
            </div>

            {loading ? <p>Loading reports...</p> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Total Price ($)</th>
                                <th>Staff</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map(s => (
                                <tr key={s._id}>
                                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                                    <td>{s.product?.name || 'Unknown'}</td>
                                    <td>{s.quantity}</td>
                                    <td>${s.totalPrice.toFixed(2)}</td>
                                    <td>{s.staff?.name}</td>
                                </tr>
                            ))}
                            {sales.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center' }}>No sales data for the selected period.</td>
                                </tr>
                            )}
                        </tbody>
                        {sales.length > 0 && (
                            <tfoot>
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'right', fontWeight: 'bold', borderTop: '2px solid var(--border-color)' }}>Grand Total:</td>
                                    <td colSpan="2" style={{ fontWeight: 'bold', borderTop: '2px solid var(--border-color)' }}>
                                        ${sales.reduce((acc, s) => acc + s.totalPrice, 0).toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            )}
        </div>
    );
};

export default Reports;
