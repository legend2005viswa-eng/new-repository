const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// Get all products (with pagination, search, filter)
router.get('/', protect, async (req, res) => {
    try {
        const pageSize = 10;
        const page = Number(req.query.pageNumber) || 1;

        // Search by name
        const keyword = req.query.keyword ? {
            name: {
                $regex: req.query.keyword,
                $options: 'i',
            },
        } : {};

        // Filter by category
        const categoryFilter = req.query.category ? { category: req.query.category } : {};

        // Filter by price range
        const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
        const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Number.MAX_SAFE_INTEGER;
        const priceFilter = { price: { $gte: minPrice, $lte: maxPrice } };

        const query = { ...keyword, ...categoryFilter, ...priceFilter };

        const count = await Product.countDocuments(query);
        const products = await Product.find(query)
            .populate('category', 'name')
            .limit(pageSize)
            .skip(pageSize * (page - 1));

        res.json({ products, page, pages: Math.ceil(count / pageSize) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Add Product
router.post('/', protect, adminOnly, async (req, res) => {
    const { name, description, price, stockQuantity, category } = req.body;
    try {
        const product = new Product({
            name, description, price, stockQuantity, category
        });
        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Update Product
router.put('/:id', protect, adminOnly, async (req, res) => {
    const { name, description, price, stockQuantity, category } = req.body;
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            product.name = name;
            product.description = description;
            product.price = price;
            product.stockQuantity = stockQuantity;
            product.category = category;
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Delete Product
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            await product.deleteOne(); // Use deleteOne() instead of remove() to avoid deprecation
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
