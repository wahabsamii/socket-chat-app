import mongoose from "mongoose";

const dbConnect = async() => {
    try {
        await mongoose.connect(process.env.MONGODB_SECRET);
        console.log('DB CONNECTED');
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

export default dbConnect;