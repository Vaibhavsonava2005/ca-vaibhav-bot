import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAudit extends Document {
    userId: mongoose.Schema.Types.ObjectId;
    status: 'Pending' | 'In-Progress' | 'Completed';
    currentStep: number;

    // Part 1: PBC List (File URLs or Confirmations)
    pbc: {
        trialBalance?: string;
        ledgerDump?: string;
        financialStatements?: string;
        bankStatements?: string;
        balanceConfirmation?: string;
        brs?: string;
        topLedgers?: string;
        stockValuation?: string;
        cutoffDocs?: string;
        gstReturns?: string;
        tdsReturns?: string;
        taxPassbook?: string;
    };

    // Part 2: Calculations
    calculations: {
        depreciation: {
            booksValue: number;
            taxValue: number;
            difference: number;
        };
        interest: {
            loanAmount: number;
            bankCharged: number;
            calculated: number;
            discrepancy: number;
        };
        ratios: {
            gpRatioCurrent: number;
            gpRatioPrevious: number;
            debtorTurnover: number;
        }
    };

    // Part 3: Procedures
    findings: Array<{
        title: string;
        description: string;
        severity: 'Low' | 'Medium' | 'High';
    }>;

    createdAt: Date;
    updatedAt: Date;
}

const AuditSchema: Schema<IAudit> = new Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        status: { type: String, enum: ['Pending', 'In-Progress', 'Completed'], default: 'Pending' },
        currentStep: { type: Number, default: 0 },

        pbc: {
            trialBalance: String,
            ledgerDump: String,
            financialStatements: String,
            bankStatements: String,
            balanceConfirmation: String,
            brs: String,
            topLedgers: String,
            stockValuation: String,
            cutoffDocs: String,
            gstReturns: String,
            tdsReturns: String,
            taxPassbook: String,
        },

        calculations: {
            depreciation: {
                booksValue: { type: Number, default: 0 },
                taxValue: { type: Number, default: 0 },
                difference: { type: Number, default: 0 },
            },
            interest: {
                loanAmount: { type: Number, default: 0 },
                bankCharged: { type: Number, default: 0 },
                calculated: { type: Number, default: 0 },
                discrepancy: { type: Number, default: 0 },
            },
            ratios: {
                gpRatioCurrent: { type: Number, default: 0 },
                gpRatioPrevious: { type: Number, default: 0 },
                debtorTurnover: { type: Number, default: 0 },
            }
        },

        findings: [{
            title: String,
            description: String,
            severity: String
        }]
    },
    { timestamps: true }
);

const Audit: Model<IAudit> = mongoose.models.Audit || mongoose.model<IAudit>('Audit', AuditSchema);

export default Audit;
