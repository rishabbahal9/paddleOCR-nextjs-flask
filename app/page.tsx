'use client';

import { useState } from 'react';

const supportedLanguages = [
  { code: 'en', name: 'English' },
  { code: 'ch', name: 'Chinese (Simplified)' },
  { code: 'devanagari', name: 'Hindi (Devanagari)' },
  { code: 'korean', name: 'Korean' },
  { code: 'japan', name: 'Japanese' },
  { code: 'chinese_cht', name: 'Chinese (Traditional)' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'ka', name: 'Kannada' },
  { code: 'latin', name: 'Latin' },
  { code: 'arabic', name: 'Arabic' },
  { code: 'cyrillic', name: 'Cyrillic' },
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [ocrResult, setOcrResult] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }

    setIsLoading(true);
    setError('');
    setOcrResult('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('lang', selectedLang);

    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Something went wrong');
      }

      const data = await response.json();
      setOcrResult(data.text);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white">
          PaddleOCR with Next.js and Flask
        </h1>

        <div className="space-y-4">
          <div>
            <label htmlFor="language-select" className="sr-only">
              Choose language
            </label>
            <select
              id="language-select"
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="block w-full px-3 py-2 text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            >
              {supportedLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="file-upload" className="sr-only">
              Choose file
            </label>
            <input
              id="file-upload"
              name="file-upload"
              type="file"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-violet-50 file:text-violet-700
                hover:file:bg-violet-100
                dark:file:bg-violet-900/20 dark:file:text-violet-300
                dark:hover:file:bg-violet-900/30"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !file}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Processing...' : 'Extract Text'}
          </button>
        </div>

        {error && (
          <div className="p-4 mt-4 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/20 dark:text-red-300">
            <p>
              <span className="font-medium">Error:</span> {error}
            </p>
          </div>
        )}

        {ocrResult && (
          <div className="p-4 mt-4 text-sm text-gray-700 bg-gray-100 rounded-lg dark:bg-gray-700/20 dark:text-gray-300">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Extracted Text:</h2>
            <p className="mt-2">{ocrResult}</p>
          </div>
        )}
      </div>
    </main>
  );
}
