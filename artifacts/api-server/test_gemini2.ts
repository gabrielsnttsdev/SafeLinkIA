import { GoogleGenerativeAI } from "@google/generative-ai";

async function run() {
  const genAI = new GoogleGenerativeAI("AIzaSyDGQXjy5FRDlxH7yFRA2Xixf-8xARZBCuk");

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyDGQXjy5FRDlxH7yFRA2Xixf-8xARZBCuk`);
    const data = await response.json();
    console.log("Models:", data);
  } catch(e) {
    console.error(e);
  }
}

run();
