import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('sb-token')?.value;

        if (!token) {
            return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
        }

        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
        }

        return NextResponse.json({
            user: {
                id: user.id,
                name: user.user_metadata.name,
                email: user.email,
                companyName: user.user_metadata.companyName,
                role: user.user_metadata.role
            }
        }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: 'Server error' }, { status: 500 });
    }
}
