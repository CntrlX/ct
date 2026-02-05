import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import supertest from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import publicRoutes from '../routes/public.js';
import Timer from '../models/Timer.js';

let mongoServer;
let request;
let app;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    app = express();
    app.use(express.json());
    app.use('/api/public', publicRoutes);

    request = supertest(app);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async () => {
    await Timer.deleteMany({});
});

describe('Public API', () => {
    it('should return 400 if shop is missing', async () => {
        const res = await request.get('/api/public/timer');
        expect(res.status).toBe(400);
    });

    it('should return 404 if no active timer', async () => {
        const res = await request.get('/api/public/timer?shop=test.myshopify.com');
        expect(res.status).toBe(404);
    });

    it('should return active timer', async () => {
        const shop = 'test.myshopify.com';
        await Timer.create({
            shop,
            name: 'Test Timer',
            type: 'EVERGREEN',
            durationMinutes: 10,
            isActive: true,
            targetType: 'ALL'
        });

        const res = await request.get(`/api/public/timer?shop=${shop}`);
        expect(res.status).toBe(200);
        expect(res.body.name).toBe('Test Timer');
    });

    it('should prioritize product specific timer', async () => {
        const shop = 'test.myshopify.com';
        const productId = '123';

        // Global timer
        await Timer.create({
            shop,
            name: 'Global Timer',
            type: 'EVERGREEN',
            durationMinutes: 10,
            isActive: true,
            targetType: 'ALL'
        });

        // Product timer
        await Timer.create({
            shop,
            name: 'Product Timer',
            type: 'FIXED',
            startDate: new Date(Date.now() - 10000),
            endDate: new Date(Date.now() + 10000),
            isActive: true,
            targetType: 'PRODUCT',
            targetIds: [productId]
        });

        const res = await request.get(`/api/public/timer?shop=${shop}&productId=${productId}`);
        expect(res.status).toBe(200);
        expect(res.body.name).toBe('Product Timer');
    });
});

describe('Unit Tests: Timer Model', () => {
    it('should require shop', async () => {
        try {
            await Timer.create({ name: 'No Shop' });
        } catch (e) {
            expect(e.errors.shop).toBeDefined();
        }
    });

    it('should default targetType to ALL', async () => {
        const t = await Timer.create({
            shop: 'test',
            name: 'Default Target',
            type: 'FIXED'
        });
        expect(t.targetType).toBe('ALL');
    });
});
