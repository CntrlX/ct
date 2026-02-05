import mongoose from "mongoose";

const TimerSchema = new mongoose.Schema({
    shop: {
        type: String,
        required: true,
        index: true,
    },
    name: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ["FIXED", "EVERGREEN"],
        required: true,
    },
    targetType: {
        type: String,
        enum: ["ALL", "PRODUCT", "COLLECTION"],
        default: "ALL",
    },
    targetIds: {
        type: [String],
        default: [],
    },
    startDate: {
        type: Date,
    },
    endDate: {
        type: Date,
    },
    durationMinutes: {
        type: Number, // For evergreen timers
    },
    design: {
        template: { type: String, default: "default" },
        backgroundColor: { type: String, default: "#000000" },
        textColor: { type: String, default: "#ffffff" },
        position: { type: String, enum: ["top", "bottom", "inline"], default: "top" },
        heading: { type: String, default: "Limited Time Offer!" },
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.model("Timer", TimerSchema);
