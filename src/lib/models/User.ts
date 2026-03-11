import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    role: 'client' | 'admin';
    companyName: string;
    createdAt: Date;
}

const UserSchema: Schema<IUser> = new Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: false }, // Optional for OAuth, but required for credentials
        role: { type: String, enum: ['client', 'admin'], default: 'client' },
        companyName: { type: String, required: true },
    },
    { timestamps: true }
);

// Prevent overwriting model if already compiled
const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
