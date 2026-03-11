import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, password, companyName, role } = body;

        if (!name || !email || !password || !companyName) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        // Sign up with Supabase Auth
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    companyName,
                    role: role || 'client',
                },
            },
        });

        if (error) {
            console.error("Supabase Register Error:", error);
            return NextResponse.json({ message: error.message }, { status: 400 });
        }

        return NextResponse.json({
            message: 'User registered successfully',
            user: {
                id: data.user?.id,
                name: data.user?.user_metadata.name,
                email: data.user?.email
            }
        }, { status: 201 });

    } catch (error: any) {
        console.error("Registration Server Error:", error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}
