import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

function ttsApiPlugin(): Plugin {
  const handler = async (req: any, res: any, next: any) => {
    if (!req.url?.startsWith('/api/tts')) return next();
    try {
      const url = new URL(req.url, 'http://localhost');
      const lang = (url.searchParams.get('lang') || 'en-US').trim();
      const text = (url.searchParams.get('text') || '').trim().slice(0, 500);
      if (!text) {
        res.statusCode = 400;
        res.end('Missing text');
        return;
      }

      // 1. Official Google Cloud Text-to-Speech API (if GOOGLE_TTS_API_KEY is configured)
      const googleKey = process.env.GOOGLE_TTS_API_KEY;
      if (googleKey) {
        const gRes = await fetch(
          `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(googleKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              input: { text },
              voice: { languageCode: lang, ssmlGender: 'NEUTRAL' },
              audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95 },
            }),
          }
        );
        if (gRes.ok) {
          const data: any = await gRes.json();
          if (data?.audioContent) {
            const buf = Buffer.from(data.audioContent, 'base64');
            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Cache-Control', 'public, max-age=3600');
            res.end(buf);
            return;
          }
        }
      }

      // 2. Official Azure AI Speech TTS API (if AZURE_SPEECH_KEY & AZURE_SPEECH_REGION are configured)
      const azureKey = process.env.AZURE_SPEECH_KEY;
      const azureRegion = process.env.AZURE_SPEECH_REGION;
      if (azureKey && azureRegion) {
        const safeText = text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        const ssml = `<speak version='1.0' xml:lang='${lang}'><voice xml:lang='${lang}'>${safeText}</voice></speak>`;
        const aRes = await fetch(
          `https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`,
          {
            method: 'POST',
            headers: {
              'Ocp-Apim-Subscription-Key': azureKey,
              'Content-Type': 'application/ssml+xml',
              'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
            },
            body: ssml,
          }
        );
        if (aRes.ok) {
          const buf = Buffer.from(await aRes.arrayBuffer());
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(buf);
          return;
        }
      }

      // No server TTS provider key configured
      res.statusCode = 501;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Server TTS requires GOOGLE_TTS_API_KEY or AZURE_SPEECH_KEY' }));
    } catch (err: any) {
      res.statusCode = 500;
      res.end(err?.message || 'TTS error');
    }
  };

  return {
    name: 'tts-api-middleware',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), ttsApiPlugin()],
  server: {
    proxy: {
      '/api/news-rss': {
        target: 'https://news.google.com',
        changeOrigin: true,
        followRedirects: true,
        rewrite: (path) => path.replace(/^\/api\/news-rss/, '/rss/search'),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      },
    },
  },
  preview: {
    proxy: {
      '/api/news-rss': {
        target: 'https://news.google.com',
        changeOrigin: true,
        followRedirects: true,
        rewrite: (path) => path.replace(/^\/api\/news-rss/, '/rss/search'),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      },
    },
  },
})

