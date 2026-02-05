import express from "express";
import Timer from "../models/Timer.js";

const router = express.Router();

// Middleware to get shop from session
const getShop = (res) => {
    return res.locals.shopify.session.shop;
};

// @route   POST /api/timers
// @desc    Create a new timer
router.post("/", async (req, res) => {
    try {
        const shop = getShop(res);
        const timer = await Timer.create({ ...req.body, shop });
        res.status(201).json(timer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @route   GET /api/timers
// @desc    Get all timers for the shop
router.get("/", async (req, res) => {
    try {
        const shop = getShop(res);
        const timers = await Timer.find({ shop }).sort({ createdAt: -1 });
        res.status(200).json(timers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @route   GET /api/timers/:id
// @desc    Get a single timer
router.get("/:id", async (req, res) => {
    try {
        const shop = getShop(res);
        const timer = await Timer.findOne({ _id: req.params.id, shop });
        if (!timer) return res.status(404).json({ error: "Timer not found" });
        res.status(200).json(timer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @route   PUT /api/timers/:id
// @desc    Update a timer
router.put("/:id", async (req, res) => {
    try {
        const shop = getShop(res);
        const timer = await Timer.findOneAndUpdate(
            { _id: req.params.id, shop },
            req.body,
            { new: true, runValidators: true }
        );
        if (!timer) return res.status(404).json({ error: "Timer not found" });
        res.status(200).json(timer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @route   DELETE /api/timers/:id
// @desc    Delete a timer
router.delete("/:id", async (req, res) => {
    try {
        const shop = getShop(res);
        const timer = await Timer.findOneAndDelete({ _id: req.params.id, shop });
        if (!timer) return res.status(404).json({ error: "Timer not found" });
        res.status(200).json({ message: "Timer deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
