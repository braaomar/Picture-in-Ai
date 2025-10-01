
import React, { useState, useCallback } from 'react';
import { editImageWithGemini } from './services/geminiService';

// --- Helper Functions (defined outside component) ---

const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const [header, data] = result.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'application/octet-stream';
      resolve({ base64: data, mimeType });
    };
    reader.onerror = (error) => reject(error);
  });
};


// --- Icon Components (defined outside component) ---

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
  </svg>
);

const Loader: React.FC = () => (
    <div className="flex flex-col items-center justify-center gap-4">
        <svg className="animate-spin h-10 w-10 text-sky-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-slate-500 text-center">AI is creating your moment...<br/>This may take a minute.</p>
    </div>
);

// --- Main App Component ---

export default function App() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file (PNG, JPG, etc.).');
        return;
      }
      setOriginalFile(file);
      setError(null);
      setGeneratedImageUrl(null);
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      
      // Clean up the object URL when component unmounts or file changes
      return () => URL.revokeObjectURL(objectUrl);
    }
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalFile) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const { base64, mimeType } = await fileToBase64(originalFile);
      const prompt = "Please edit this image to show the adult person in the photo giving a warm, comforting hug to a younger, child version of themselves. The style should be realistic and blend seamlessly with the original photo, creating a heartwarming and emotional scene.";
      
      const resultBase64 = await editImageWithGemini(base64, mimeType, prompt);

      if (resultBase64) {
        setGeneratedImageUrl(`data:image/png;base64,${resultBase64}`);
      } else {
        throw new Error('The AI model did not return an image. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [originalFile]);
  
  const handleReset = () => {
    setOriginalFile(null);
    setPreviewUrl(null);
    setGeneratedImageUrl(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">Inner Child Hug</h1>
          <p className="mt-3 text-lg text-slate-600 max-w-2xl mx-auto">Reconnect with your younger self. Upload a photo to create a powerful image of self-compassion and love.</p>
        </header>

        <main className="bg-white rounded-2xl shadow-lg p-6 md:p-8 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Upload & Control */}
                <div className="flex flex-col space-y-6">
                    <h2 className="text-2xl font-semibold text-slate-700 border-b pb-3">1. Upload Your Photo</h2>
                    <div className="flex-grow">
                        <label htmlFor="image-upload" className="cursor-pointer group block w-full h-full min-h-[250px] border-2 border-dashed border-slate-300 rounded-lg hover:border-sky-500 transition-colors flex items-center justify-center p-4">
                            {previewUrl ? (
                                <img src={previewUrl} alt="Your upload" className="max-h-80 w-auto object-contain rounded-md" />
                            ) : (
                                <div className="text-center text-slate-500">
                                    <UploadIcon className="h-12 w-12 mx-auto mb-2 text-slate-400 group-hover:text-sky-500 transition-colors" />
                                    <span className="font-medium">Click to upload an image</span>
                                    <p className="text-sm">PNG, JPG, or WEBP</p>
                                </div>
                            )}
                        </label>
                        <input id="image-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleImageChange} />
                    </div>
                     {originalFile && (
                        <div className="flex flex-col sm:flex-row gap-4">
                             <button
                                onClick={handleGenerateClick}
                                disabled={!originalFile || isLoading}
                                className="w-full flex items-center justify-center gap-2 bg-sky-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-sky-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all shadow-sm"
                            >
                                <SparklesIcon className="h-5 w-5" />
                                Generate Your Hug
                            </button>
                            <button
                                onClick={handleReset}
                                disabled={isLoading}
                                className="w-full sm:w-auto bg-slate-200 text-slate-700 font-medium py-3 px-6 rounded-lg hover:bg-slate-300 disabled:opacity-50 transition-colors"
                            >
                                Reset
                            </button>
                        </div>
                     )}
                </div>

                {/* Right Column: Result */}
                <div className="flex flex-col space-y-6">
                    <h2 className="text-2xl font-semibold text-slate-700 border-b pb-3">2. Your Reconnection</h2>
                    <div className="w-full h-full min-h-[250px] bg-slate-100 rounded-lg flex items-center justify-center p-4">
                        {isLoading && <Loader />}
                        {error && !isLoading && <div className="text-center text-red-600 bg-red-50 p-4 rounded-lg"><strong>Error:</strong> {error}</div>}
                        {!isLoading && !error && generatedImageUrl && (
                            <div className="text-center space-y-4">
                                <img src={generatedImageUrl} alt="Generated hug with inner child" className="max-h-[450px] w-auto object-contain rounded-md shadow-md" />
                                <a 
                                  href={generatedImageUrl} 
                                  download="inner-child-hug.png"
                                  className="inline-block bg-green-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-green-700 transition-all shadow-sm"
                                >
                                    Download Image
                                </a>
                            </div>
                        )}
                        {!isLoading && !error && !generatedImageUrl && (
                            <div className="text-center text-slate-500">
                                <p>Your heartwarming image will appear here.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
        
        <footer className="text-center mt-8">
            <p className="text-slate-500">Powered by Gemini AI</p>
        </footer>
      </div>
    </div>
  );
}
