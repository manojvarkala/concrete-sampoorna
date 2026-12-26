
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Shield, User, BookOpen, Award, Settings, Edit, Save, ListChecks, Timer, FileText } from 'lucide-react';

const InstructionsPage: React.FC = () => {
    const { user } = useAppContext();

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Instructions</h1>
            {user?.type === 'admin' ? <AdminInstructions /> : <UserInstructions />}
        </div>
    );
};

const InstructionCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6 flex items-start">
        <div className="mr-4 text-primary-500 flex-shrink-0">{icon}</div>
        <div>
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">{title}</h3>
            <div className="text-gray-600 dark:text-gray-400 space-y-2">{children}</div>
        </div>
    </div>
);


const AdminInstructions: React.FC = () => {
    return (
        <div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                <Shield className="w-6 h-6 mr-2 text-primary-500" /> Admin Guide
            </h2>

            <InstructionCard icon={<Settings size={32} />} title="Accessing the Admin Dashboard">
                <p>You can access the admin dashboard by clicking the "Admin" link with a shield icon in the header. This page is only visible to you.</p>
            </InstructionCard>
            
            <InstructionCard icon={<ListChecks size={32} />} title="Configuring Exams">
                <p>On the admin page, you'll find a dropdown menu listing all available exams.</p>
                <p>Select an exam to load its current configuration into the form below.</p>
            </InstructionCard>

            <InstructionCard icon={<Edit size={32} />} title="Editing Exam Details">
                <p>You can modify the following fields for the selected exam:</p>
                <ul className="list-disc list-inside space-y-1 pl-2">
                    <li><strong>Exam Title:</strong> The name of the exam displayed to users.</li>
                    <li><strong>Exam Topic (for AI):</strong> This is a crucial field. The question generator uses this topic to generate relevant questions. Be specific and clear (e.g., "React hooks for state management").</li>
                    <li><strong>Number of Questions:</strong> How many questions the AI should generate for the exam.</li>
                    <li><strong>Duration:</strong> The time limit for the exam in minutes.</li>
                    <li><strong>Passing Score:</strong> The minimum percentage required to pass the exam.</li>
                </ul>
            </InstructionCard>

            <InstructionCard icon={<Save size={32} />} title="Saving Changes">
                <p>After making your desired changes, click the "Save Changes" button. The updates will be applied immediately for all users.</p>
                <p>A confirmation message will appear briefly to indicate that the changes have been saved.</p>
            </InstructionCard>

        </div>
    );
};

const UserInstructions: React.FC = () => {
    return (
        <div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                <User className="w-6 h-6 mr-2 text-primary-500" /> User Guide
            </h2>
            
            <InstructionCard icon={<BookOpen size={32} />} title="Practice Exams">
                 <p>From the dashboard, you can start a "Practice" exam for any topic. This mode is for learning and does not count towards certification.</p>
                 <p><strong>Free users</strong> have a limited number of practice attempts per exam. <strong>Premium users</strong> have unlimited practice attempts.</p>
            </InstructionCard>

            <InstructionCard icon={<Award size={32} />} title="Official Exams">
                <p>Official exams are available to <strong>Premium users</strong>. These are certification exams.</p>
                <p>You have a limited number of attempts to pass each official exam. If you pass, you will be issued a certificate.</p>
            </InstructionCard>

            <InstructionCard icon={<Timer size={32} />} title="Taking an Exam">
                <p>Once an exam starts, a timer will begin counting down. The exam will be submitted automatically when the time runs out.</p>
                <p>You can navigate between questions using the "Previous" and "Next" buttons. Your selected answer is saved automatically when you click on an option.</p>
                <p>Click "Submit Exam" on the last question to finish the exam and see your results.</p>
            </InstructionCard>

            <InstructionCard icon={<FileText size={32} />} title="Results and Certificates">
                <p>After submitting, you'll see your score and whether you passed or failed.</p>
                <p>If you pass an official exam, a button to view and download your PDF certificate will be available on the results page.</p>
            </InstructionCard>

        </div>
    );
};

export default InstructionsPage;
