import Link from "next/link";
import { Header } from "@/components/Header";
import { RequirementsList } from "@/components/RequirementsList";
import { TreePine, Upload, Shield, Zap, FileSearch, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <Header />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <TreePine className="h-4 w-4" />
            Chhattisgarh Forest Department
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            AI-Powered Tender Document Validation
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Automatically validate all 19 required documents for government tender submissions
            using advanced AI technology. Fast, accurate, and compliant.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/validate"
              className="inline-flex items-center justify-center gap-2 bg-green-700 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-green-800 transition-colors shadow-lg shadow-green-700/25"
            >
              <Upload className="h-5 w-5" />
              Start Validation
            </Link>
            <a
              href="#requirements"
              className="inline-flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:border-green-600 hover:text-green-700 transition-colors"
            >
              View Requirements
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          How It Works
        </h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Upload className="h-6 w-6 text-green-700" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">1. Upload Documents</h3>
            <p className="text-gray-600">
              Upload your tender documents (PDF or images) or provide URLs to documents
              stored online.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <FileSearch className="h-6 w-6 text-green-700" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">2. AI Analysis</h3>
            <p className="text-gray-600">
              Our AI automatically identifies, classifies, and validates each document
              against the 19 requirements.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-green-700" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">3. Get Results</h3>
            <p className="text-gray-600">
              Receive a detailed validation report with PASS/FAIL status for each
              requirement and AI explanations.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-green-800 text-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Use This System?</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <Zap className="h-12 w-12 mx-auto mb-4 text-green-300" />
              <h3 className="text-xl font-semibold mb-2">Fast Processing</h3>
              <p className="text-green-100">
                Validate all 19 documents in seconds instead of hours of manual review.
              </p>
            </div>
            <div className="text-center">
              <Shield className="h-12 w-12 mx-auto mb-4 text-green-300" />
              <h3 className="text-xl font-semibold mb-2">Accurate Validation</h3>
              <p className="text-green-100">
                AI-powered checks for dates, formats, amounts, and cross-references.
              </p>
            </div>
            <div className="text-center">
              <FileSearch className="h-12 w-12 mx-auto mb-4 text-green-300" />
              <h3 className="text-xl font-semibold mb-2">Detailed Reports</h3>
              <p className="text-green-100">
                Get clear explanations for each validation decision with extracted values.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Requirements Section */}
      <section id="requirements" className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Document Requirements
          </h2>
          <p className="text-center text-gray-600 mb-8">
            The following 19 documents are required for tender validation
          </p>
          <RequirementsList />
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-green-700 to-green-800 rounded-2xl p-8 md:p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Validate Your Documents?</h2>
          <p className="text-green-100 mb-8 max-w-2xl mx-auto">
            Start validating your tender documents now. You&apos;ll need an API key from
            OpenAI (for images) or Google Gemini (for PDFs and images).
          </p>
          <Link
            href="/validate"
            className="inline-flex items-center justify-center gap-2 bg-white text-green-800 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-green-50 transition-colors"
          >
            <Upload className="h-5 w-5" />
            Start Validation
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <TreePine className="h-6 w-6 text-green-700" />
              <span className="font-semibold text-gray-800">Forest Tender Validation</span>
            </div>
            <p className="text-sm text-gray-500">
              Powered by OpenAI GPT-4o & Google Gemini • Built for Chhattisgarh Forest Department
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
