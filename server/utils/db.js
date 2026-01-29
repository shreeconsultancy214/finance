import mongoose from "mongoose"

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is missing in environment variables");
    }
    const finalURI = `${process.env.MONGODB_URI}/financeDB`;

    try {
        mongoose.connection.on('connected', () => console.log('MongoDB connected successfully'));
        await mongoose.connect(finalURI);
    } catch (error) {
        console.log('Error connecting to MongoDB:', error.message);
    }
};

export default connectDB;