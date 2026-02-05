import mongoose from "mongoose";

const AnalyticsSchema = new mongoose.Schema({
    shop: {
        type: String,
        required: true,
        index: true,
    },
    timerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Timer",
        required: true,
        index: true,
    },
    impressions: {
        type: Number,
        default: 0,
    },
    clicks: {
        type: Number,
        default: 0,
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.model("Analytics", AnalyticsSchema);
