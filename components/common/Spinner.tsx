
import React from 'react';

const Spinner: React.FC<{ text?: string }> = ({ text = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="w-12 h-12 border-4 border-t-4 border-gray-200 border-t-primary-600 rounded-full animate-spin"></div>
      {text && <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">{text}</p>}
    </div>
  );
};

export default Spinner;
