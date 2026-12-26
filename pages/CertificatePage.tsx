
import React from 'react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import Certificate from '../components/certificate/Certificate';
import { AlertCircle, Download } from 'lucide-react';

const CertificatePage: React.FC = () => {
    const { user, lastResult } = useAppContext();
    const navigate = useNavigate();

    if (!lastResult || !lastResult.passed || !user) {
        return (
            <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200 rounded-lg max-w-lg mx-auto">
                <AlertCircle className="w-12 h-12 mx-auto mb-4" />
                <h2 className="text-2xl font-bold">No Certificate Available</h2>
                <p>A certificate is only available for successfully passed official exams.</p>
                <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 text-white bg-primary-600 rounded-md hover:bg-primary-700">
                    Return to Dashboard
                </button>
            </div>
        );
    }
    
    const certificateData = {
        userName: user.name,
        examName: lastResult.examTitle,
        completionDate: new Date(lastResult.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    };

    const fileName = `Certificate_${user.name.replace(' ', '_')}_${lastResult.examTitle.replace(' ', '_')}.pdf`;

    return (
        <div className="container mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Certificate</h1>
                <PDFDownloadLink
                    document={<Certificate {...certificateData} />}
                    fileName={fileName}
                    className="flex items-center justify-center px-4 py-2 text-base font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700"
                >
                    {(({ loading }: { loading: boolean }) => (loading ? <span>Loading document...</span> : <><Download className="w-5 h-5 mr-2"/>Download PDF</>)) as any}
                </PDFDownloadLink>
            </div>

            <div className="w-full h-[calc(100vh-12rem)] border-4 border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
                <PDFViewer width="100%" height="100%" showToolbar={true}>
                    <Certificate {...certificateData} />
                </PDFViewer>
            </div>
        </div>
    );
};

export default CertificatePage;
