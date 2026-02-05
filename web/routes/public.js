import express from "express";
import cors from "cors";
import Timer from "../models/Timer.js";
import Analytics from "../models/Analytics.js";

const router = express.Router();

// Enable CORS for all routes in this router
router.use(cors());

// @route   GET /api/public/timer
// @desc    Get active timer for a shop/product
// @access  Public
router.get("/timer", async (req, res) => {
    try {
        const { shop, productId, collectionIds } = req.query;

        if (!shop) {
            return res.status(400).json({ error: "Missing shop parameter" });
        }

        // Parse collectionIds if provided (comma separated)
        const collections = collectionIds ? collectionIds.split(",") : [];

        // Find active timers for this shop
        // Priority: Product > Collection > All
        // We fetch all active timers and filter in code or use complex query
        // Improving query: Find active timers that match our criteria

        // We verify shop exists/is installed? 
        // For now assuming shop parameter is valid. In prod, check Shop model.

        const now = new Date();

        const query = {
            shop,
            isActive: true,
            $or: [
                { type: "EVERGREEN" },
                { type: "FIXED", startDate: { $lte: now }, endDate: { $gte: now } }
            ]
        };

        const timers = await Timer.find(query).lean();

        if (!timers || timers.length === 0) {
            return res.status(404).json({ message: "No active timers" });
        }

        // Filtering priority
        let selectedTimer = null;

        // 1. Product specific
        if (productId) {
            selectedTimer = timers.find(t => t.targetType === "PRODUCT" && t.targetIds.includes(productId));
        }

        // 2. Collection specific
        if (!selectedTimer && collections.length > 0) {
            selectedTimer = timers.find(t => t.targetType === "COLLECTION" && t.targetIds.some(id => collections.includes(id)));
        }

        // 3. All products
        if (!selectedTimer) {
            selectedTimer = timers.find(t => t.targetType === "ALL");
        }

        if (!selectedTimer) {
            return res.status(404).json({ message: "No matching timer" });
        }

        // Async track impression (fire and forget)
        // In real app, might want to debounce or use a separate analytics endpoint to avoid write on read
        try {
            await Analytics.findOneAndUpdate(
                { timerId: selectedTimer._id, shop },
                { $inc: { impressions: 1 }, $setOnInsert: { lastUpdated: new Date() } },
                { upsert: true, new: true }
            );
            // Also update Timer's simplified impression count if we stick to that or just rely on Analytics model
            // Updating Timer schema has no 'impressions' field defined in previous step (I decided against it in thought but user might expect it). 
            // I created Analytics model, so I use that. 
        } catch (e) {
            console.error("Analytics error", e);
        }

        res.status(200).json(selectedTimer);

    } catch (error) {
        console.error("Public API Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

export default router;
