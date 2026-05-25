import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import transactionRoutes from './routes/transactionRoutes.js';
import authRoutes from './routes/authRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import adminTransactionRoutes from './routes/adminTransactionRoutes.js';
import positionRoutes from './routes/positionRoutes.js';
import db from './config/db.js';
import { listCustomers } from './controllers/customerController.js';
import { listCategories } from './controllers/categoryController.js';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    // Kiểm tra kết nối DB đơn giản
    db.query('SELECT 1', (err) => {
        if (err) {
            console.error('Health Check - Lỗi kết nối DB:', err);
            return res.status(500).json({ 
                status: 'error', 
                message: 'Kết nối cơ sở dữ liệu thất bại',
                timestamp: new Date()
            });
        }
        res.status(200).json({ 
            status: 'ok', 
            message: 'Hệ thống Backend hoạt động bình thường',
            timestamp: new Date()
        });
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/admin/categories', categoryRoutes);
app.use('/api/admin/customers', customerRoutes);
app.use('/api/admin/transactions', adminTransactionRoutes);
app.use('/api/positions', positionRoutes);

// Temporary test endpoint
app.get('/api/test-customers-route', (req, res) => {
    res.json({ ok: true, routesBound: true });
});

// Diagnostic: list registered routes
app.get('/api/_routes', (req, res) => {
    try {
        const routes = [];
        app._router.stack.forEach((middleware) => {
            if (middleware.route) { // routes registered directly on the app
                const methods = Object.keys(middleware.route.methods).join(',');
                routes.push({ path: middleware.route.path, methods });
            } else if (middleware.name === 'router') { // router middleware
                middleware.handle.stack.forEach((handler) => {
                    if (handler.route) {
                        const methods = Object.keys(handler.route.methods).join(',');
                        routes.push({ path: handler.route.path, methods });
                    }
                });
            }
        });
        res.json({ count: routes.length, routes });
    } catch (err) {
        res.status(500).json({ error: String(err) });
    }
});

// Public read-only endpoints (no auth) so frontend can display lists
app.get('/api/public/customers', listCustomers);
app.get('/api/public/categories', listCategories);

// Root Route
app.get('/', (req, res) => {
  res.json({ message: 'Chào mừng bạn đến với API Quản lý Chi tiêu' });
});

export default app;
