import mongoose from "mongoose";

const UserSchema = mongoose.Schema({
    username: {type: String, required: true},
    email: String,
    password: String
});

const User = mongoose.model('User', UserSchema);
export default User;