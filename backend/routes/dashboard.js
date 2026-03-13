const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// Get Dashboard Data (Admin generally views all metrics)
// "Both roles can update their profile information. Admin views dashboard with low stock alerts and sales analytics"
router.get('/', protect, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalProductsCount = await Product.countDocuments();

        // Today's Sales
        const todaySales = await Sale.find({ createdAt: { $gte: today }, status: 'Completed' });
        const todaysSalesTotal = todaySales.reduce((acc, sale) => acc + sale.totalPrice, 0);

        // Low stock count (threshold: let's say < 10)
        const LOW_STOCK_THRESHOLD = 10;
        const lowStockProducts = await Product.find({ stockQuantity: { $lt: LOW_STOCK_THRESHOLD } }).populate('category', 'name');
        const lowStockCount = lowStockProducts.length;

        // Recent Sales
        const recentSales = await Sale.find({ status: 'Completed' })
            .populate('product', 'name')
            .populate('staff', 'name')
            .sort('-createdAt')
            .limit(5);

        res.json({
            totalProductsCount,
            todaysSalesTotal,
            lowStockCount,
            lowStockProducts,
            recentSales,
            threshold: LOW_STOCK_THRESHOLD
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Export Sales Report (Reports Module)
// Generate basic sales data for csv easily exportable in frontend
router.get('/reports', protect, adminOnly, async (req, res) => {
    try {
        const fromDate = req.query.from || new Date('2000-01-01'); // default to long ago
        const toDate = req.query.to ? new Date(req.query.to) : new Date();
        // Inclusive logic
        toDate.setHours(23, 59, 59, 999);

        const sales = await Sale.find({
            createdAt: { $gte: new Date(fromDate), $lte: toDate },
            status: 'Completed'
        })
            .populate('product', 'name')
            .populate('staff', 'name')
            .sort('createdAt');

        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
