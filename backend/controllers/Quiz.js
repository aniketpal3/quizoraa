const pdf = require('pdf-parse'); // Library to extract text from PDF buffers
const { generateQuizFromText } = require('../utils/aiHelper'); // Helper that talks to Gemini AI

exports.generateQuiz = async (req, res) => {
    try {
        const { type, tags, numQuestions, difficulty } = req.body;
        let textToProcess = "";

        if (type === 'instant' && tags) {
            textToProcess = `Generate a ${difficulty} difficulty quiz with ${numQuestions} questions about these topics: ${tags.join(", ")}.`;
        } else if (req.file) {
            const data = await pdf(req.file.buffer);
            textToProcess = data.text.substring(0, 15000);
        } else {
            return res.status(400).json({
                success: false,
                message: "Please provide a PDF or select topics.",
            });
        }

        const quiz = await generateQuizFromText(textToProcess);

        if (!quiz || !Array.isArray(quiz) || quiz.length === 0) {
            return res.status(500).json({
                success: false,
                message: "AI failed to generate quiz.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Quiz generated successfully!",
            quiz,
        });
    } catch (error) {
        console.error("Error in generateQuiz:", error);
        return res.status(500).json({
            success: false,
            message: "Server error occurred.",
        });
    }
};

