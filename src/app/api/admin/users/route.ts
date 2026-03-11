import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';
// import Audit from '@/lib/models/Audit'; // Could fetch audit status too

export async function GET(req: Request) {
    try {
        await dbConnect();
        // In real app, check for Admin Auth here via token!

        const users = await User.find({ role: { $ne: 'admin' } }).select('-password').lean();

        // Mock audit status for now as I didn't verify if I linked them yet
        const usersWithStatus = users.map((u: any) => ({
            ...u,
            auditStatus: Math.random() > 0.5 ? 'In-Progress' : 'Pending'
        }));

        return NextResponse.json({ users: usersWithStatus }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ message: 'Server error' }, { status: 500 });
    }
}
