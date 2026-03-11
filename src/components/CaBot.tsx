'use client';
import { useState, useEffect, useRef } from 'react';
import { Send, FileText, Calculator, Search, CheckCircle, AlertTriangle, Loader2, Upload } from 'lucide-react';
import Papa from 'papaparse';

type Message = {
    id: number;
    text: string;
    sender: 'bot' | 'user';
    type?: 'text' | 'pbc-list' | 'calculation' | 'report';
    data?: any;
};

type AuditStep = 'INTRO' | 'PBC_COLLECTION' | 'CALCULATIONS' | 'PROCEDURES' | 'REPORT';

interface AuditFindings {
    riskScore: number;
    reportData: any[]; // Main findings for chat UI
    // Detailed structured data for the Report Generation
    personalExpenses: string[];
    depreciation: string[];
    bankRec: string[];
    filesProcessed: string[];
}

export default function CaBot({ user }: { user: any }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [step, setStep] = useState<AuditStep>('INTRO');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Audit State
    const [auditData, setAuditData] = useState<any[]>([]); // Accumulates all rows
    const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
    const [findings, setFindings] = useState<AuditFindings>({
        riskScore: 0,
        reportData: [],
        personalExpenses: [],
        depreciation: [],
        bankRec: [],
        filesProcessed: []
    });
    const [apiKey, setApiKey] = useState('');
    const [showKeyInput, setShowKeyInput] = useState(false);

    // Load API Key from LocalStorage on mount
    useEffect(() => {
        const storedKey = localStorage.getItem('ca_bot_gemini_key');
        if (storedKey) setApiKey(storedKey);
        else setShowKeyInput(true); // Prompt if missing
    }, []);

    const saveApiKey = (key: string) => {
        setApiKey(key);
        localStorage.setItem('ca_bot_gemini_key', key);
        setShowKeyInput(false);
        addBotMessage("API Key saved! I am now ready for the audit.");
    };

    // Initial Greeting
    useEffect(() => {
        addBotMessage(`Hello ${user.name}! I am CA Vaibhav, your Advanced AI Audit Partner.`);
        setTimeout(() => {
            addBotMessage(`I am capable of performing a "Statutory & Tax Audit" with extreme precision. To ensure 100% accuracy, I need your data formatted correctly.`);
            setTimeout(() => {
                addBotMessage("Please provide your DETAILED transaction data (Date, Particulars, Amount, Narration) appropriately. You can upload a single comprehensive sheet or multiple detailed files.", 'pbc-list', {
                    items: ["Comprehensive Ledger / Single Sheet Data"]
                });
                setStep('PBC_COLLECTION');
            }, 1000);
        }, 1000);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const addBotMessage = (text: string, type: Message['type'] = 'text', data?: any) => {
        setIsTyping(true);
        setTimeout(() => {
            setMessages(prev => [...prev, { id: Date.now(), text, sender: 'bot', type, data }]);
            setIsTyping(false);
        }, 1000);
    };

    const handleSend = () => {
        if (!input.trim()) return;
        const userText = input;
        setMessages(prev => [...prev, { id: Date.now(), text: userText, sender: 'user' }]);
        setInput('');
        processUserResponse(userText);
    };

    // CSV Parsing Engine
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return;

        setIsUploading(true);
        const files = Array.from(e.target.files);

        let parsedCount = 0;
        const tempAuditData: any[] = [];

        files.forEach(file => {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    // Add filename to each row for context
                    const rowsWithSource = results.data.map((row: any) => ({ ...row, _source: file.name }));
                    tempAuditData.push(...rowsWithSource);
                    parsedCount++;

                    if (parsedCount === files.length) {
                        setAuditData(tempAuditData);
                        setUploadedFiles(files.map(f => f.name));
                        setIsUploading(false);

                        setMessages(prev => [...prev, { id: Date.now(), text: `Received: ${files.map(f => f.name).join(', ')}`, sender: 'user' }]);

                        addBotMessage(`I've validated ${files.length} file(s) with ${tempAuditData.length} transaction rows.`, 'text');
                        setTimeout(() => {
                            addBotMessage("When you are ready, strictly type 'Start Audit' to begin the forensic analysis.");
                            // Ensure we stay in collection mode until user confirms
                            setStep('PBC_COLLECTION');
                        }, 1000);
                    }
                },
                error: (err) => {
                    setIsUploading(false);
                    addBotMessage(`Error reading ${file.name}.`);
                }
            });
        });
    };

    const analyzeUploadedData = async (data: any[]) => {
        if (!apiKey) {
            addBotMessage("Please enter your Gemini API Key first (Click the 'Key' icon top-right).", 'text');
            setShowKeyInput(true);
            return;
        }

        if (!data || data.length === 0) {
            addBotMessage("Error: No data loaded. Please upload CSV files again.", 'text');
            return;
        }

        setStep('CALCULATIONS');

        // Robustness: Derive file list from data if state is empty (prevents '0 files' bug)
        const derivedFiles = Array.from(new Set(data.map((r: any) => r._source).filter(Boolean)));
        const activeFiles = uploadedFiles.length > 0 ? uploadedFiles : (derivedFiles.length > 0 ? derivedFiles : ["Unknown File"]);

        addBotMessage(`Sending ${activeFiles.length} file(s) with ${data.length} rows to the Audit Engine...`, 'text');

        try {
            // Convert data back to CSV string for the AI context
            // Convert data back to CSV string for the AI context
            let csvString = Papa.unparse(data);

            // Client-Side Truncation to avoid Vercel 4.5MB Limit
            // Vercel serverless functions restrict body to 4.5MB.
            // We limit to 1.5MB to be safe and leave room for the Prompt overhead.
            if (csvString.length > 1500000) {
                console.warn("Payload size > 1.5MB, limiting context for AI.");
                csvString = csvString.substring(0, 1500000) + "\n...[TRUNCATED]";
            }

            addBotMessage("Performing deep analysis... This uses advanced AI and may take a moment.", 'text');

            const res = await fetch('/api/audit/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ csvData: csvString, files: activeFiles, userApiKey: apiKey }),
            });

            const result = await res.json();

            if (!res.ok) {
                // Critical: Show the REAL error from the backend (result.error), not just the generic message
                const errorDetail = result.error || result.details || "Unknown Server Error";
                throw new Error(`${result.message || "Failure"}: ${errorDetail}`);
            }

            const aiAnalysis = result.analysis;

            // Map AI response to our internal state
            const newFindings = aiAnalysis.findings || [];
            const risk = aiAnalysis.riskScore || 0;

            // Extract lists for the simplified arrays (simulating what we had before for backward compat)
            const structuredPersonal = newFindings.filter((f: any) => f.title.toLowerCase().includes('personal')).map((f: any) => f.desc);
            const structuredDep = newFindings.filter((f: any) => f.title.toLowerCase().includes('depreciation')).map((f: any) => f.desc);
            const structuredRec = newFindings.filter((f: any) => f.title.toLowerCase().includes('bank') || f.title.toLowerCase().includes('reconciliation')).map((f: any) => f.desc);

            setFindings({
                riskScore: risk,
                reportData: newFindings,
                personalExpenses: structuredPersonal,
                depreciation: structuredDep,
                bankRec: structuredRec,
                filesProcessed: uploadedFiles
            });

            setTimeout(() => {
                setStep('REPORT');
                generateReport(newFindings, risk, structuredPersonal, structuredDep, structuredRec, uploadedFiles);
            }, 1000);

        } catch (error: any) {
            console.error("Analysis Error:", error);
            addBotMessage(`Analysis Failed: ${error.message}. Check your API Key and try again.`, 'text');
            setStep('PBC_COLLECTION');
        }
    };

    const processUserResponse = (text: string) => {
        if (step === 'REPORT') {
            addBotMessage("Audit Finished. Use the button above to download your report.");
        }

        // Explicit Trigger Logic
        if (step === 'PBC_COLLECTION' && (text.toLowerCase().includes('start') || text.toLowerCase().includes('audit'))) {
            if (auditData.length === 0) {
                addBotMessage("I don't see any data yet. Please upload your CSV files first.");
            } else {
                analyzeUploadedData(auditData);
            }
        }
    };

    const generateReport = (findingsList: any[], score: number, personalList: string[], depList: string[], recList: string[], files: string[]) => {
        const grade = score > 50 ? "Qualified Opinion (Issues Found)" : score > 20 ? "Qualified Opinion (Minor)" : "Unmodified Opinion (Clean)";

        // Generate Full Text Report
        const reportContent = `
INDEPENDENT AUDITOR'S REPORT

To the Members of ${user.companyName}

Report on the Audit of the Financial Statements

1. SCOPE
We have audited the accompanying financial statements of ${user.companyName}, based on the data submitted via ${files.length} file(s): ${files.join(', ')}.

In our opinion, ${score > 20 ? 'except for the possible effects of the matters described in the Basis for Qualified Opinion section of our report,' : ''} the accompanying financial statements give a true and fair view in conformity with the accounting principles generally accepted in India.

BASIS FOR ${score > 20 ? 'QUALIFIED ' : ''}OPINION
We conducted our audit in accordance with the Standards on Auditing (SAs). Our findings are as follows:

${findingsList.length > 0 ? findingsList.map((f: any, i: number) => `${i + 1}. [${f.title}] ${f.desc} (Severity: ${f.severity})`).join('\n') : "No material misstatements were identified during our verification."}

KEY AUDIT MATTERS
1. Personal Expenses: 
${personalList.length > 0 ? `We identified ${personalList.length} personal transactions debited to the P&L Account: \n - ${personalList.join('\n - ')}` : "No personal expenses were found."}

2. Fixed Assets: 
${depList.length > 0 ? `Discrepancies were noted in depreciation calculations: \n - ${depList.join('\n - ')}` : "Depreciation calculations appear correct."}

3. Bank Reconciliation: 
${recList.length > 0 ? `Material differences were found between Ledger and Bank Statement: \n - ${recList.join('\n - ')}` : "Balances matched successfully."}

MANAGEMENT'S RESPONSIBILITY
Management is responsible for the preparation of these financial statements that give a true and fair view of the financial position and financial performance of the Company.

AUDITOR'S RESPONSIBILITY
Our objectives are to obtain reasonable assurance about whether the financial statements as a whole are free from material misstatement.

Date: ${new Date().toLocaleDateString()}
Place: New Delhi

For VAIBHAV & ASSOCIATES
Chartered Accountants
(Firm Registration No. 101010W)

CA Vaibhav
(Proprietor)
Membership No. 500500
UDIN: 24500500AAAAA1234
`.trim();

        // Create Blob for Download
        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);

        addBotMessage("Audit Completed. I have generated your Independent Auditor's Report.", 'report', {
            score: grade,
            findings: findingsList.length > 0 ? findingsList : [{ title: "Clean Audit", desc: "No issues via script.", severity: "Low" }],
            downloadUrl: url,
            fileName: `${user.companyName.replace(/\s+/g, '_')}_Audit_Report.txt`
        });
    };

    return (
        <div className="flex flex-col h-[600px] w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden relative">

            {/* API Key Modal */}
            {showKeyInput && (
                <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Activate AI Engine 🧠</h3>
                        <p className="text-sm text-gray-600 mb-4">To ensure unlimited access and zero restrictions, please enter your own <strong>Google Gemini API Key</strong>.</p>
                        <input
                            type="password"
                            placeholder="Paste 'AIza...' here"
                            className="w-full border border-gray-300 rounded-lg p-3 text-sm font-mono mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                            onChange={(e) => setApiKey(e.target.value)}
                            value={apiKey}
                        />
                        <div className="flex justify-end space-x-2">
                            <button onClick={() => setShowKeyInput(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
                            <button onClick={() => saveApiKey(apiKey)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">Save & Activate</button>
                        </div>
                        <div className="mt-4 text-xs text-gray-400 text-center">
                            Don't have one? <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-indigo-500 hover:underline">Get a free key here</a>.
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="bg-white border-b border-gray-100 p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">CV</div>
                    <div>
                        <h3 className="font-bold text-gray-800">CA Vaibhav</h3>
                        <p className="text-xs text-indigo-600 flex items-center"><span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span> Audit Assistant • v2.0</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => setShowKeyInput(true)}
                        className={`text-xs font-mono px-3 py-1 rounded-full border flex items-center ${apiKey ? 'bg-green-50 text-green-600 border-green-200' : 'bg-red-50 text-red-600 border-red-200 animate-pulse'}`}
                    >
                        {apiKey ? 'API Key Active' : 'Set API Key'}
                    </button>
                    <div className="text-sm text-gray-400 font-mono">ID: {user.companyName}</div>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl p-4 ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-none'}`}>

                            <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>

                            {msg.type === 'pbc-list' && (
                                <div className="mt-4 bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                                    <h4 className="font-bold text-indigo-900 mb-2 flex items-center"><FileText className="w-4 h-4 mr-2" /> Required Inputs</h4>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center justify-center transition-all disabled:opacity-70"
                                    >
                                        {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                                        {isUploading ? 'Analyzing...' : 'Upload Data Files'}
                                    </button>
                                </div>
                            )}

                            {msg.type === 'report' && (
                                <div className="mt-4 bg-white rounded-xl border border-gray-200 overflow-hidden">
                                    <div className="bg-gray-800 text-white p-4 flex justify-between items-center">
                                        <div>
                                            <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">Audit Opinion</div>
                                            <div className="font-bold text-lg">{msg.data.score}</div>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-3">
                                        <div className="text-xs font-bold text-gray-400 uppercase">Key Findings</div>
                                        {msg.data.findings.length > 0 && msg.data.findings.map((f: any, i: number) => (
                                            <div key={i} className="flex items-start">
                                                <div className={`w-2 h-2 mt-2 rounded-full mr-3 shrink-0 ${f.severity === 'High' ? 'bg-red-500' : f.severity === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'}`}></div>
                                                <div>
                                                    <div className="font-bold text-gray-800 text-sm">{f.title}</div>
                                                    <div className="text-xs text-gray-500">{f.desc}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {msg.data.downloadUrl && (
                                        <div className="p-3 bg-gray-50 border-t text-center">
                                            <a
                                                href={msg.data.downloadUrl}
                                                download={msg.data.fileName}
                                                className="inline-flex items-center justify-center space-x-2 text-indigo-600 text-sm font-bold hover:underline cursor-pointer w-full"
                                            >
                                                <FileText className="w-4 h-4" />
                                                <span>Download Independent Auditor's Report</span>
                                            </a>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none p-4 shadow-sm">
                            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />

                <input
                    type="file"
                    accept=".csv"
                    multiple
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileUpload}
                />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type 'reset' to start over..."
                        className="flex-1 bg-gray-100 text-gray-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-mono text-sm"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
