import { GoogleGenAI } from "@google/genai";
import puppeteer from 'puppeteer';
import { db } from '../firebase.ts';
import { doc, setDoc } from 'firebase/firestore';

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function startMatchWatcher() {
  if (!ai) {
    console.error("MatchWatcher: Gemini API Key missing, skipping.");
    return;
  }

  try {
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    
    setInterval(async () => {
      const page = await browser.newPage();
      try {
        await page.goto("https://www.cricbuzz.com/live-cricket-scorecard", { waitUntil: 'networkidle2' });
        const screenshot = await page.screenshot({ encoding: "base64" });
        
        const result = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              role: "user",
              parts: [
                { text: "Analyze this cricket scorecard screenshot and return JSON with { event: 'WICKET | HYPE | RECOVERY', intensity: 1-10, ritual_type: 'SHOCKWAVE | CELEBRATION | HEARTBEAT', reasoning: '...' }" },
                { inlineData: { mimeType: "image/png", data: screenshot } }
              ]
            }
          ]
        });
        
        const text = result.text;
        if (!text) throw new Error("No text returned from Gemini");
        const data = JSON.parse(text.replace(/```json\n?|\n?```/g, ''));
        
        await setDoc(doc(db, 'matches', 'live'), { ...data, updatedAt: new Date().toISOString() });
        console.log("MatchWatcher: Updated Firebase", data);
      } catch (e) {
        console.error("MatchWatcher Error:", e);
      } finally {
        await page.close();
      }
    }, 15000); 
  } catch (e) {
    console.error("MatchWatcher: Failed to launch browser", e);
  }
}
