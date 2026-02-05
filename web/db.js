import mongoose from "mongoose";

const connectDB = async () => {
    try {
        let uri = process.env.MONGO_URI;

        if (!uri) {
            console.log("No MONGO_URI found, starting in-memory MongoDB...");
            // Dynamic import to avoid issues if not installed or needed
            const { MongoMemoryServer } = await import("mongodb-memory-server");
            const mongod = await MongoMemoryServer.create();
            uri = mongod.getUri();
            console.log(`In-memory MongoDB started at ${uri}`);
        }

        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
