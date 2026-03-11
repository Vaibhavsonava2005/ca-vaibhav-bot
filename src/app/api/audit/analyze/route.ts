import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini
// In a real app, use process.env.GEMINI_API_KEY
// For this demo context, we use the provided key directly to ensure it works immediately for the user.
// DEFAULT KEY (Used if user doesn't provide one, though likely unstable)
const DEFAULT_KEY = process.env.GEMINI_API_KEY || "";

export async function POST(req: Request) {
    try {
        const { csvData, files, userApiKey } = await req.json();

        if (!csvData) {
            return NextResponse.json({ message: "No data provided" }, { status: 400 });
        }

        // Initialize Gemini (Prefer User Key, Fallback to Server Key, strict validation)
        const apiKey = userApiKey || DEFAULT_KEY;
        if (!apiKey) {
            return NextResponse.json({ message: "Configuration Error", error: "No API Key available." }, { status: 401 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);

        // Initialize Model (Fallback Chain)
        // We will try these models in order until one works.
        const modelIds = ["gemini-1.5-flash", "gemini-1.5-flash-001", "gemini-1.5-pro", "gemini-pro", "gemini-1.0-pro"];

        let analysis = null;
        let lastError = null;

        // ULTRA-SAFE LIMIT: 15k chars for speed
        const truncatedData = csvData.substring(0, 15000);

        const prompt = `
        You are Vaibhav, an elite Chartered Accountant.
        Audit this SAMPLE of financial data (CSV) for strict compliance.
        
        **Goal**: Identify 3-5 major violations (Personal exp, Depreciation, GST/TDS).
        **Speed**: Be concise.

        **DATA (First ~15k chars)**:
        \`\`\`csv
        ${truncatedData}
        \`\`\`
        
        **Your Goal**: "Ultimate Accuracy". Do not let minor things slide. Treat this as a Statutory Audit.

        **STRICT AUDIT RULES (Apply Indian Accounting Standards & Income Tax Act, 1961):**
        1. **Personal Expenses (Sec 37)**: Aggressively scan 'Narration' and 'Description' for personal nature items (Movies, Vacation, Personal Shopping, Swiggy/Zomato/Blinkit not for office, Family dinners, etc.). If it looks personal, FLAG IT.
        2. **Depreciation (Sec 32)**:
           - Check dates. Assets bought < 180 days before year-end (assume year ends March 31) get HALF depreciation.
        3. **Bank Reconciliation**:
           - Identify missing entries or mismatches if Opening/Closing balances are provided.
        4. **TDS & GST Compliance**:
           - Flag round-sum cash withdrawals (Sec 40A(3) violation risks).

        **OUTPUT FORMAT (JSON ONLY)**:
        {
            "riskScore": number (0-100, where 100 is extremely risky),
            "findings": [
                { 
                    "title": "Specific Violation Name", 
                    "desc": "Precise description citing the transaction date, amount, and the specific rule violated.", 
                    "severity": "Critical" | "High" | "Medium" 
                }
            ],
            "opinion": "Unmodified" | "Qualified" | "Adverse",
            "key_audit_matters": ["Matter 1", "Matter 2"]
        }
        `;

        // Iterative Fallback Mechanism
        for (const modelId of modelIds) {
            try {
                console.log(`Attempting analysis with model: ${modelId}`);
                const model = genAI.getGenerativeModel({ model: modelId });
                const result = await model.generateContent(prompt);
                const response = result.response;
                let text = response.text();
                text = text.replace(/^```json/, '').replace(/```$/, '').trim();
                analysis = JSON.parse(text);

                // If we get here, it worked!
                break;
            } catch (error: any) {
                console.warn(`Model ${modelId} failed:`, error.message);
                lastError = error;
                // Continue to next model
            }
        }

        if (!analysis) {
            // All models failed
            throw lastError || new Error("All available AI models failed to respond.");
        }

        return NextResponse.json({ success: true, analysis });

    } catch (error: any) {
        console.error("Gemini Audit Error:", error);
        return NextResponse.json({ message: "Audit Analysis Failed", error: error.message }, { status: 500 });
    }
}
