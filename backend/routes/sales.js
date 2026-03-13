const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// Get Sales (Admin views all, Staff views own or maybe all depending on policy, let's assume all or just theirs)
router.get('/', protect, async (req, res) => {
    try {
        let sales;
        if (req.user.role === 'Admin') {
            sales = await Sale.find({}).populate('product', 'name').populate('staff', 'name').sort('-createdAt');
        } else {
            sales = await Sale.find({ staff: req.user.id }).populate('product', 'name').populate('staff', 'name').sort('-createdAt');
        }
        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create Sale (Staff + Admin)
router.post('/', protect, async (req, res) => {
    const { productId, quantity } = req.body;
    try {
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        if (product.stockQuantity < quantity) {
            return res.status(400).json({ message: 'Insufficient stock' });
        }

        const totalPrice = product.price * quantity;

        // Create Sale
        const sale = new Sale({
            product: productId,
            staff: req.user.id,
            quantity,
            totalPrice
        });

        const createdSale = await sale.save();

        // Deduct stock
        product.stockQuantity -= quantity;
        await product.save();

        res.status(201).json(createdSale);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Update Sale (e.g., status)
router.put('/:id', protect, adminOnly, async (req, res) => {
    const { status } = req.body;
    try {
        const sale = await Sale.findById(req.params.id);
        if (sale) {
            sale.status = status;
            const updatedSale = await sale.save();
            res.json(updatedSale);
        } else {
            res.status(404).json({ message: 'Sale not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Cancel (Delete/Cancel) Sale
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);
        if (sale) {
            if (sale.status !== 'Cancelled') {
                const product = await Product.findById(sale.product);
                if (product) {
                    product.stockQuantity += sale.quantity; // Restore stock
                    await product.save();
                }
            }
            sale.status = 'Cancelled';
            await sale.save();
            res.json({ message: 'Sale cancelled and stock restored' });
        } else {
            res.status(404).json({ message: 'Sale not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
