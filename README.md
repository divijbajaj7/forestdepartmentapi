# Forest Tender Validation UI

AI-powered tender document validation system for the Chhattisgarh Forest Department. This application validates 19 required documents for government tender submissions using Google's Gemini AI.

## Features

- **Upload Documents**: Drag & drop PDF/image files or paste document URLs
- **AI Validation**: Automatic classification and validation of 19 document requirements
- **Detailed Results**: PASS/FAIL/REVIEW status with AI explanations for each requirement
- **Export Reports**: Download validation reports as JSON
- **Secure**: API keys stored locally in browser, not on servers

## Getting Started

### Prerequisites

- Node.js 18+
- A Gemini API key (free from [Google AI Studio](https://aistudio.google.com/apikey))

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd forest-tender-ui
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env.local` file with a default API key:
```bash
cp .env.example .env.local
# Edit .env.local and add your GEMINI_API_KEY
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your GitHub repository
4. (Optional) Add `GEMINI_API_KEY` environment variable
5. Deploy!

## Document Requirements

The system validates 19 document categories:

1. Legal Entity Proof
2. PAN Card
3. MSME / Udyam Certificate
4. Aadhaar Card
5. GST Registration
6. EMD (Earnest Money Deposit)
7. Turnover Proof / CA Certificate
8. Government Supply Experience
9. Bidder Escalation Matrix
10. Warranty Certificate
11. OEM Authorization Certificate
12. Lab Test Report (NABL/ILAC)
13. ISI / BIS Certificate
14. Annexure 1 - Covering Letter
15. Annexure 2 - Document Checklist
16. Annexure 3 - Technical Specification
17. Annexure 5 - Power of Attorney
18. Annexure 8 - Integrity Pact
19. APS - Additional Performance Security

## Testing

Use the sample document URLs from the backend repository for testing:
```
https://uqqyaymisipxlpmsspjm.supabase.co/storage/v1/object/public/forest_validation_docs/17658908548022.pdf
```

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: Google Gemini 2.0 Flash
- **Validation**: Zod
- **Icons**: Lucide React

## License

ISC
