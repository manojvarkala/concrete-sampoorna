import React, { useMemo } from 'react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import Certificate, { gradeForScore } from '../components/certificate/Certificate';
import { AlertCircle, Download, ShieldCheck } from 'lucide-react';

/** Stable verification ID derived from the attempt, e.g. CS-2026-8F3K2Q. */
export const makeVerificationId = (seed: string, dateIso: string): string => {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(-6);
  const year = new Date(dateIso).getFullYear() || new Date().getFullYear();
  return `CS-${year}-${code}`;
};

const CertificatePage: React.FC = () => {
    const { user, lastResult } = useAppContext();
    const navigate = useNavigate();

    const certificateData = useMemo(() => {
        if (!lastResult || !user) return null;
        const verificationId = makeVerificationId(
            `${user.id}|${user.name}|${lastResult.examId}|${lastResult.date}|${lastResult.score}`,
            lastResult.date,
        );
        return {
            userName: user.name,
            examName: lastResult.examTitle,
            subject: lastResult.examTitle,
            score: lastResult.score,
            grade: gradeForScore(lastResult.score),
            verificationId,
            completionDate: new Date(lastResult.date).toLocaleDateString('en-GB', {
                year: 'numeric', month: 'long', day: 'numeric',
            }),
        };
    }, [lastResult, user]);

    if (!lastResult || !lastResult.passed || lastResult.attemptType !== 'paid' || !user || !certificateData) {
        return (
            <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200 rounded-lg max-w-lg mx-auto">
                <AlertCircle className="w-12 h-12 mx-auto mb-4" />
                <h2 className="text-2xl font-bold">No Certificate Available</h2>
                <p>Certificates are issued only for passed certification exams. Practice exams do not carry a certificate.</p>
                <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 text-white bg-primary-600 rounded-md hover:bg-primary-700">
                    Return to Dashboard
                </button>
            </div>
        );
    }

    const fileName = `Concrete-Sampoorna-Certificate_${user.name.replace(/\s+/g, '_')}_${certificateData.verificationId}.pdf`;

    return (
        <div className="container mx-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Certificate</h1>
                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <ShieldCheck className="w-4 h-4 text-[#b8912f]" />
                        {certificateData.grade} · {Math.round(certificateData.score)}% · Verification ID {certificateData.verificationId}
                    </p>
                </div>
                <PDFDownloadLink
                    document={<Certificate {...certificateData} />}
                    fileName={fileName}
                    className="flex items-center justify-center px-5 py-2.5 text-base font-medium text-[#d9bc6a] bg-[#0b1f3a] border border-[#b8912f] rounded-md shadow-sm hover:bg-[#1d3a5f]"
                >
                    {(({ loading }: { loading: boolean }) => (loading ? <span>Preparing PDF…</span> : <><Download className="w-5 h-5 mr-2"/>Download PDF (A4)</>)) as any}
                </PDFDownloadLink>
            </div>

            <div className="w-full h-[calc(100vh-12rem)] border-2 border-[#b8912f] rounded-lg overflow-hidden shadow-lg">
                <PDFViewer width="100%" height="100%" showToolbar={true}>
                    <Certificate {...certificateData} />
                </PDFViewer>
            </div>
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                Print-ready A4 landscape. Keep your verification ID — it is printed on the certificate
                for employer verification at concrete.examsampoorna.com/verify.
            </p>
        </div>
    );
};

export default CertificatePage;
