import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        // Sign in with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            return NextResponse.json({ message: error.message }, { status: 401 });
        }

        const session = data.session;
        if (!session) {
            return NextResponse.json({ message: 'Login failed' }, { status: 401 });
        }

        // Set token in cookie (manually for now to keep existing structure, 
        // though Supabase has its own cookie helpers this is simpler for migration)
        const response = NextResponse.json({
            message: 'Login successful',
            user: {
                id: data.user.id,
                name: data.user.user_metadata.name,
                email: data.user.email,
                role: data.user.user_metadata.role
            }
        });

        response.cookies.set('sb-token', session.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        });

        return response;

    } catch (error: any) {
        return NextResponse.json({ message: 'Server error', error: error.message }, { status: 500 });
    }
}
