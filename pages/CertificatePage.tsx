import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import Certificate, { gradeForScore } from '../components/certificate/Certificate';
import { modulesApi } from '../services/modulesApi';
import type { CertificateRecord } from '../modules/certificates/types';
import { CERTIFICATE_CONFIG } from '../constants';
import Spinner from '../components/common/Spinner';
import { AlertCircle, Download, ShieldCheck } from 'lucide-react';

/**
 * The PDF prints only the DB-issued verification ID
 * (certificates.verification_id). ExamPage issues the certificate right
 * after saving the result and stores the ID on lastResult; this page
 * additionally resolves it itself (idempotent issue / own-certificates
 * lookup by resultId) in case that request is still in flight or
 * failed. If no issued ID can be obtained, it says so — it never
 * derives or invents one client-side.
 */
const CertificatePage: React.FC = () => {
    const { user, lastResult, dispatch } = useAppContext();
    const navigate = useNavigate();
    const [resolved, setResolved] = useState<CertificateRecord | null>(null);
    const [resolving, setResolving] = useState(false);
    const [resolveError, setResolveError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const attemptedForRef = useRef('');

    const eligible = Boolean(
        lastResult?.passed && lastResult.attemptType === 'paid' && user);
    const verificationId =
        resolved?.verificationId ?? lastResult?.certificateVerificationId;
    const resultId = lastResult?.resultId;
    const issuanceError = resolveError ?? lastResult?.certificateError;

    // Resolve the issued certificate when we have the saved result id
    // but no verification ID yet (issuance in flight or failed earlier).
    useEffect(() => {
        if (!eligible || verificationId || !resultId || !lastResult) return;
        const key = `${resultId}|${attempt}`;
        if (attemptedForRef.current === key) return;
        attemptedForRef.current = key;
        let cancelled = false;
        setResolving(true);
        setResolveError(null);
        (async () => {
            try {
                // Idempotent server-side: returns the existing record
                // if ExamPage's issuance already landed.
                return await modulesApi.issueCertificate(resultId);
            } catch (err: any) {
                // The certificate may exist despite the failed request
                // (lost response / concurrent issuance) — look it up
                // among own certificates for this exact result.
                const existing = (await modulesApi.fetchCertificates())
                    .find((c) => c.resultId === resultId);
                if (existing) return existing;
                throw err;
            }
        })().then((certificate) => {
            if (cancelled) return;
            setResolved(certificate);
            dispatch({ type: 'PATCH_LAST_RESULT', payload: {
                examId: lastResult.examId, date: lastResult.date,
                patch: {
                    certificateVerificationId: certificate.verificationId,
                    certificateIssuedAt: certificate.issuedAt,
                    certificateError: undefined,
                },
            } });
        }).catch((err: any) => {
            if (!cancelled)
                setResolveError(err?.message
                    || 'Certificate issuance failed. Please try again.');
        }).finally(() => {
            if (!cancelled) setResolving(false);
        });
        return () => { cancelled = true; };
    }, [eligible, verificationId, resultId, attempt, lastResult, dispatch]);

    // No result id and no error yet: the result save / issuance from
    // ExamPage is still in flight. Wait for the context patch, but do
    // not spin forever if it never arrives.
    useEffect(() => {
        if (!eligible || verificationId || resultId || issuanceError) return;
        const timer = setTimeout(() => setResolveError(
            'Certificate issuance is taking longer than expected. ' +
            'Your issued certificates are also listed under My Certificates ' +
            'in your profile — please check there, or try again.'),
            20000);
        return () => clearTimeout(timer);
    }, [eligible, verificationId, resultId, issuanceError]);

    const certificateData = useMemo(() => {
        if (!lastResult || !user || !verificationId) return null;
        // Prefer the DB record's snapshots when we fetched it; otherwise
        // lastResult carries the same score/exam the record was issued
        // from, plus the issued ID and issue date patched by ExamPage.
        const issuedAt = resolved?.issuedAt
            ?? lastResult.certificateIssuedAt ?? lastResult.date;
        return {
            userName: resolved?.holderName ?? user.name,
            examName: resolved?.examTitle ?? lastResult.examTitle,
            subject: resolved?.examTitle ?? lastResult.examTitle,
            score: resolved?.score ?? lastResult.score,
            grade: resolved?.grade ?? gradeForScore(lastResult.score),
            verificationId,
            completionDate: new Date(issuedAt).toLocaleDateString('en-GB', {
                year: 'numeric', month: 'long', day: 'numeric',
            }),
        };
    }, [lastResult, user, verificationId, resolved]);

    if (!eligible || !lastResult || !user) {
        return (
            <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200 rounded-lg max-w-lg mx-auto">
                <AlertCircle className="w-12 h-12 mx-auto mb-4" />
                <h2 className="text-2xl font-bold">No Certificate Available</h2>
                <p>Certificates are issued only for passed certification exams. Practice exams do not carry a certificate. Certificates already issued to you are listed under My Certificates in your profile.</p>
                <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 text-white bg-primary-600 rounded-md hover:bg-primary-700">
                    Return to Dashboard
                </button>
            </div>
        );
    }

    if (!certificateData) {
        // Passed, but no DB-issued ID (yet). Show progress or the real
        // failure — never a PDF with a made-up verification ID.
        const failed = Boolean(issuanceError) && !resolving;
        return (
            <div className={`text-center p-8 rounded-lg max-w-lg mx-auto ${failed
                ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200'
                : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200'}`}>
                {failed
                    ? <AlertCircle className="w-12 h-12 mx-auto mb-4" />
                    : <Spinner text="" />}
                <h2 className="text-2xl font-bold">
                    {failed ? 'Certificate Not Issued Yet' : 'Issuing Your Certificate…'}
                </h2>
                <p className="mt-2">
                    {failed
                        ? issuanceError
                        : 'Your result is saved and your certificate is being issued. This usually takes a few seconds.'}
                </p>
                {failed && (
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        {resultId && (
                            <button
                                onClick={() => { setResolveError(null); setAttempt((a) => a + 1); }}
                                className="px-4 py-2 text-white bg-primary-600 rounded-md hover:bg-primary-700">
                                Try Issuing Again
                            </button>
                        )}
                        <button onClick={() => navigate('/dashboard')} className="px-4 py-2 border border-current rounded-md">
                            Return to Dashboard
                        </button>
                    </div>
                )}
            </div>
        );
    }

    const verifyUrl = `${CERTIFICATE_CONFIG.verificationBaseUrl}?id=${encodeURIComponent(certificateData.verificationId)}`;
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
                for employer verification at {verifyUrl}.
            </p>
        </div>
    );
};

export default CertificatePage;
