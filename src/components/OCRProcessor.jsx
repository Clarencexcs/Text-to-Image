import { useState } from 'react';
import { extractTextFromImage } from '../services/ocrService';

const OCRProcessor = ({ imageFile, onTextExtracted }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  const handleExtract = async () => {
    if (!imageFile) return;
    
    setIsProcessing(true);
    setProgress(0);
    setStatus('Initializing...');

    try {
      const textResult = await extractTextFromImage(imageFile, (m) => {
        if (m.status === 'recognizing text') {
          setProgress(Math.round(m.progress * 100));
          setStatus('Recognizing text...');
        } else if (m.status === 'loading tesseract core') {
          setStatus('Loading Tesseract...');
        } else if (m.status === 'loading language traineddata') {
          setStatus('Loading language data...');
        } else if (m.status === 'initializing tesseract') {
          setStatus('Initializing OCR...');
        }
      });
      
      onTextExtracted(textResult);
    } catch (error) {
      console.error('Error extracting text:', error);
      setStatus('Error extracting text');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mb-10">
      <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-6">
        Extract Text
      </h2>
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
        <button
          onClick={handleExtract}
          disabled={!imageFile || isProcessing}
          className={`w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
            isProcessing || !imageFile
              ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl hover:scale-[1.02]'
          }`}
        >
          {isProcessing ? (
            <>
              <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Extract Text
            </>
          )}
        </button>

        {isProcessing && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-gray-700 dark:text-gray-300 font-medium">{status}</p>
              <p className="text-purple-600 dark:text-purple-400 font-bold">{progress}%</p>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OCRProcessor;
