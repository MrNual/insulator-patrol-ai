import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, InsulatorStatus } from "../types";

// Define the schema for the AI response
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    status: {
      type: Type.STRING,
      enum: [
        InsulatorStatus.NORMAL,
        InsulatorStatus.FLASHOVER,
        InsulatorStatus.BROKEN,
        InsulatorStatus.UNKNOWN
      ],
      description: "The condition of the insulator found in the image.",
    },
    reasoning: {
      type: Type.STRING,
      description: "Detailed explanation of visual evidence (e.g., burn marks, cracks, missing sheds) in Thai language.",
    },
    maintenanceAction: {
      type: Type.STRING,
      description: "Recommended action for the patrol officer (e.g., Monitor, Replace Immediately, None) in Thai language.",
    },
    confidenceScore: {
      type: Type.INTEGER,
      description: "Confidence level of the analysis from 0 to 100.",
    }
  },
  required: ["status", "reasoning", "maintenanceAction", "confidenceScore"],
};

export const analyzeInsulatorImage = async (base64Image: string, mimeType: string = "image/jpeg"): Promise<AnalysisResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key is missing. Please check your configuration.");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Using gemini-2.5-flash for speed and multimodal capabilities
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `
              คุณเป็นผู้เชี่ยวชาญด้านระบบไฟฟ้าแรงสูงและอุปกรณ์ฉนวนไฟฟ้า (Insulator)
              หน้าที่ของคุณคือวิเคราะห์รูปภาพที่ได้รับและระบุสภาพของลูกถ้วยไฟฟ้า
              
              เกณฑ์การวิเคราะห์:
              1. Normal (ปกติ): ลูกถ้วยสมบูรณ์ สะอาด หรือมีฝุ่นเกาะทั่วไป ไม่มีรอยแตกหรือรอยไหม้
              2. Flashover (เกิด Flashover): มีรอยไหม้ (Burn marks), รอยคาร์บอน (Carbon tracks) หรือรอยอาร์คบนผิวลูกถ้วย
              3. Broken (แตกหัก): ปีก (Shed) บิ่น, แตก, หักหายไป หรือแกนกลางเสียหาย
              4. Unknown: หากรูปภาพไม่ใช่ลูกถ้วยไฟฟ้า หรือภาพไม่ชัดเจนจนวิเคราะห์ไม่ได้

              ตอบกลับเป็น JSON ตาม Schema ที่กำหนด โดยใช้ภาษาไทยในส่วนคำอธิบาย
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2, // Low temperature for consistent classification
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI.");
    }

    const result = JSON.parse(text) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
