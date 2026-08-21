import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

interface AudioDownloaderProps {
  text: string;
  filename?: string;
  lang?: string;
}

/**
 * Client-side MP3 download of spoken text.
 * Uses a free public TTS endpoint (Google Translate's unofficial TTS API)
 * to synthesize and download an MP3 blob. No login or API key required.
 */
export const AudioDownloader: React.FC<AudioDownloaderProps> = ({
  text,
  filename = 'ikigai-insight',
  lang = 'en'
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    if (!text) return;
    setIsLoading(true);

    try {
      const encodedText = encodeURIComponent(text);
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encodedText}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch audio');

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${filename}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Error downloading audio:', error);
      alert('Could not download audio. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isLoading || !text}
      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Download className="w-4 h-4" />
      )}
      <span>{isLoading ? 'Generating...' : 'Download MP3'}</span>
    </button>
  );
};
