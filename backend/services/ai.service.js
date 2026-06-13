const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// -----------------------------
// Generate Quiz Questions
// -----------------------------
const generateQuizQuestions = async (
  subject,
  topics,
  numberOfQuestions,
  difficulty
) => {
  try {
    console.log("Starting Gemini quiz generation...");
    console.log("Using model: gemini-3.5-flash");

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 8192,
      },
    });

    const difficultyNote =
      difficulty === "mixed"
        ? "Mix easy, moderate, and hard questions."
        : `All questions should be ${difficulty} difficulty.`;

    const prompt = `
Generate EXACTLY ${numberOfQuestions} multiple choice quiz questions.

Subject: ${subject}
Topics: ${topics}
Difficulty: ${difficulty}

${difficultyNote}

RULES:
1. Return ONLY valid JSON.
2. No markdown formatting.
3. No explanations outside JSON.
4. Each question must have:
   - id
   - text
   - options
   - correctOptionId
   - explanation
   - topic
   - difficulty

FORMAT:
[
  {
    "id": "q1",
    "text": "Question text?",
    "options": [
      { "id": "a", "text": "Option A" },
      { "id": "b", "text": "Option B" },
      { "id": "c", "text": "Option C" },
      { "id": "d", "text": "Option D" }
    ],
    "correctOptionId": "a",
    "explanation": "Short explanation.",
    "topic": "Topic Name",
    "difficulty": "${difficulty}"
  }
]
`;

    const timeoutMs = 60000;

    const resultPromise = model.generateContent(prompt);

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error("AI generation timed out")),
        timeoutMs
      )
    );

    const result = await Promise.race([
      resultPromise,
      timeoutPromise,
    ]);

    console.log("Gemini response received");

    const response = await result.response;

    let text = response.text().trim();

    console.log("Raw AI response:");
    console.log(text);

    // Remove markdown wrappers if present
    text = text.replace(/```json/g, "");
    text = text.replace(/```/g, "").trim();

    // Extract JSON array
    const jsonMatch = text.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      throw new Error("Gemini returned invalid JSON format");
    }

    let questions;
    try {
      questions = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error(parseError);
      throw new Error("Gemini returned invalid JSON format");
    }

    if (!Array.isArray(questions)) {
      throw new Error("Questions response is not an array");
    }

    console.log(`Generated ${questions.length} questions`);

    return questions;

  } catch (error) {
    console.error(error);

    throw new Error(
      error.message || "Failed to generate quiz questions"
    );
  }
};

// -----------------------------
// Generate Feedback
// -----------------------------
const generateFeedback = async (
  score,
  accuracy,
  strongTopics,
  weakTopics
) => {
  try {
    console.log("Starting AI feedback generation...");
    console.log("Using model: gemini-3.5-flash");
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
    });

    const prompt = `
You are a helpful tutor.

Student Score: ${score}
Accuracy: ${accuracy}%

Strong Topics:
${strongTopics.join(", ") || "None"}

Weak Topics:
${weakTopics.join(", ") || "None"}

Write short motivational feedback in 2-3 sentences.
`;

    const result = await model.generateContent(prompt);

    const response = await result.response;

    return response.text().trim();

  } catch (error) {
    console.error(error);

    return "Good attempt! Keep practicing and improving consistently.";
  }
};

// -----------------------------
// Extract Study Material Assets
// -----------------------------
const extractStudyMaterialAssets = async (text) => {
  try {
    console.log("Starting study material extraction...");
    console.log("Using model: gemini-3.5-flash");
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 8192,
      },
    });

    const truncatedText = text.substring(0, 30000);

    const prompt = `
Analyze the following study material and return valid JSON only.

Text:
${truncatedText}

Required JSON:
{
  "subject": "Main subject name",
  "topics": ["topic1", "topic2"],
  "concepts": [
    {
      "name": "Concept name",
      "importance": "High", // High, Medium, or Low
      "difficulty": "Medium" // Hard, Medium, or Easy
    }
  ],
  "summary": {
    "overview": "Overall summary",
    "keyPoints": ["point 1", "point 2"],
    "definitions": [
      {
        "term": "Term",
        "definition": "Definition of the term"
      }
    ]
  },
  "flashcards": [
    {
      "question": "Flashcard question",
      "answer": "Flashcard answer",
      "tag": "Relevant topic tag"
    }
  ],
  "insights": {
    "examImportance": "Analysis of exam relevance",
    "repeatedKeywords": ["keyword1", "keyword2"],
    "conceptDifficultyAnalysis": "Analysis of difficulty"
  }
}
`;

    const result = await model.generateContent(prompt);

    const response = await result.response;

    let rawText = response.text().trim();

    console.log("Raw AI response (study material):");
    console.log(rawText);

    rawText = rawText.replace(/```json/g, "");
    rawText = rawText.replace(/```/g, "").trim();

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error("Gemini returned invalid JSON format");
    }

    let parsedData;
    try {
      parsedData = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error(parseError);
      throw new Error("Gemini returned invalid JSON format");
    }

    return parsedData;

  } catch (error) {
    console.error(error);

    // If it's already our custom error, rethrow it
    if (error.message === "Gemini returned invalid JSON format") {
      throw error;
    }

    throw new Error(
      "Gemini API failed: " + (error.message || "Unknown error")
    );
  }
};

// -----------------------------
// Generate Quiz From Material
// -----------------------------
const generateQuizFromMaterial = async (
  text,
  subject,
  numberOfQuestions,
  difficulty,
  type
) => {
  try {
    console.log("Starting document quiz generation...");
    console.log("Using model: gemini-3.5-flash");
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
      },
    });

    const truncatedText = text.substring(0, 30000);

    const prompt = `
Generate EXACTLY ${numberOfQuestions} quiz questions from the study material below.

Subject: ${subject}
Difficulty: ${difficulty}
Type: ${type}

Study Material:
${truncatedText}

Return ONLY valid JSON array.
`;

    const result = await model.generateContent(prompt);

    const response = await result.response;

    let rawText = response.text().trim();

    console.log("Raw AI response (quiz from material):");
    console.log(rawText);

    rawText = rawText.replace(/```json/g, "");
    rawText = rawText.replace(/```/g, "").trim();

    const jsonMatch = rawText.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      throw new Error("Gemini returned invalid JSON format");
    }

    let parsedData;
    try {
      parsedData = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error(parseError);
      throw new Error("Gemini returned invalid JSON format");
    }

    return parsedData;

  } catch (error) {
    console.error(error);

    throw new Error(
      error.message || "Failed to generate quiz from study material"
    );
  }
};

module.exports = {
  generateQuizQuestions,
  generateFeedback,
  extractStudyMaterialAssets,
  generateQuizFromMaterial,
};