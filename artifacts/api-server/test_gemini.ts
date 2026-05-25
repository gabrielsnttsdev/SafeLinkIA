import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyDGQXjy5FRDlxH7yFRA2Xixf-8xARZBCuk");

async function test() {
  try {
    const list = await (genAI as any).apiKey ? "Has Key" : "No Key";
    console.log("Status:", list);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
    });
    const response = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Hello" }] }]
    });
    console.log("Success 1.5-flash:", response.response.text());
  } catch (e: any) {
    console.error("Error flash:", e.message);
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-pro",
    });
    const response = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Hello" }] }]
    });
    console.log("Success pro:", response.response.text());
  } catch (e: any) {
    console.error("Error pro:", e.message);
  }
}

test();
