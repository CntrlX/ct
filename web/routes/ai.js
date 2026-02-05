import express from "express";

const router = express.Router();

// @route   POST /api/ai/generate
// @desc    Generate timer configuration from user intent
// @access  Private
router.post("/generate", async (req, res) => {
    try {
        const { intent, productContext } = req.body;

        // Heuristic "AI" logic
        // In a real app, this would call OpenAI or similar API

        let suggestion = {
            name: "Generated Timer",
            type: "FIXED",
            intro: "Limited Time Offer",
            targetType: "ALL",
            design: {
                backgroundColor: "#000000",
                textColor: "#ffffff",
                position: "top",
                heading: "Don't miss out!",
            }
        };

        const lowerIntent = (intent || "").toLowerCase();

        if (lowerIntent.includes("flash") || lowerIntent.includes("urgent")) {
            suggestion.type = "EVERGREEN";
            suggestion.durationMinutes = 15;
            suggestion.name = "Flash Sale Timer";
            suggestion.design.backgroundColor = "#ff0000"; // Red for urgency
            suggestion.design.heading = "Flash Sale! Ends soon.";
        } else if (lowerIntent.includes("holiday") || lowerIntent.includes("christmas")) {
            suggestion.type = "FIXED";
            suggestion.name = "Holiday Sale";
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            suggestion.startDate = new Date();
            suggestion.endDate = nextWeek;
            suggestion.design.backgroundColor = "#008000"; // Green for holiday
            suggestion.design.heading = "Holiday Special";
        } else if (lowerIntent.includes("launch")) {
            suggestion.type = "FIXED";
            suggestion.startDate = new Date();
            suggestion.endDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days
            suggestion.name = "Launch Countdown";
            suggestion.design.heading = "Launching Soon!";
        }

        // Use product title if available
        if (productContext && productContext.title) {
            suggestion.name = `${productContext.title} Promo`;
        }

        res.status(200).json(suggestion);

    } catch (error) {
        console.error("AI Generation Error:", error);
        res.status(500).json({ error: "Failed to generate suggestion" });
    }
});

export default router;
