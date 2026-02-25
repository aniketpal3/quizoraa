const axios = require('axios');
require("dotenv").config();

exports.generateQuizFromText = async (text) => {
    try {
        const modelName = "gemini-2.5-flash";
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${process.env.GEMINI_API_KEY}`;

        const payload = {
            contents: [{
                parts: [{
                    text: `
                        You are a professional quiz generator.
                        Create a multiple-choice quiz based on the specific instructions provided below.

                        Rules:
                        1. Each question must have exactly 4 options.
                        2. The response MUST be ONLY a valid JSON array of objects.
                        3. No extra text, no markdown code blocks (like \`\`\`json), just raw JSON.
                        4. Follow this exact object structure:
                        {
                            "question": "The question text",
                            "options": ["Option A", "Option B", "Option C", "Option D"],
                            "correctAnswer": 0
                        }
                        5. The correctAnswer value must be the 0-based index of the correct option.

                        Specific Quiz Instructions:
                        ---
                        ${text}
                        ---
                    `
                }]
            }]
        };

        const response = await axios.post(API_URL, payload);
        const rawResponseText = response.data.candidates[0].content.parts[0].text;

        // Extract JSON from response
        const startIndex = rawResponseText.indexOf('[');
        const endIndex = rawResponseText.lastIndexOf(']');

        if (startIndex === -1 || endIndex === -1) {
            throw new Error("Invalid AI response format.");
        }

        const jsonString = rawResponseText.substring(startIndex, endIndex + 1);
        return JSON.parse(jsonString);

    } catch (error) {
        console.error("Error in AI Helper:", error.message);
        throw new Error("Failed to generate a valid quiz.");
    }
};