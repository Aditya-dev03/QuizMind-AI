export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  options: Option[];
  correctOptionId: string;
  topic: string;
}

export const mockQuiz: Question[] = [
  {
    id: "q1",
    text: "Which of the following is not a React hook?",
    options: [
      { id: "a", text: "useState" },
      { id: "b", text: "useFetch" },
      { id: "c", text: "useEffect" },
      { id: "d", text: "useContext" }
    ],
    correctOptionId: "b",
    topic: "React Basics"
  },
  {
    id: "q2",
    text: "What does CSS stand for?",
    options: [
      { id: "a", text: "Computer Style Sheets" },
      { id: "b", text: "Creative Style System" },
      { id: "c", text: "Cascading Style Sheets" },
      { id: "d", text: "Colorful Style Sheets" }
    ],
    correctOptionId: "c",
    topic: "CSS Basics"
  },
  {
    id: "q3",
    text: "In JavaScript, which operator is used for strict equality?",
    options: [
      { id: "a", text: "==" },
      { id: "b", text: "===" },
      { id: "c", text: "=" },
      { id: "d", text: "!==" }
    ],
    correctOptionId: "b",
    topic: "JavaScript"
  },
  {
    id: "q4",
    text: "Which HTML tag is used to define an internal style sheet?",
    options: [
      { id: "a", text: "<script>" },
      { id: "b", text: "<style>" },
      { id: "c", text: "<css>" },
      { id: "d", text: "<link>" }
    ],
    correctOptionId: "b",
    topic: "HTML"
  },
  {
    id: "q5",
    text: "Which method is used to serialize an object into a JSON string?",
    options: [
      { id: "a", text: "JSON.stringify()" },
      { id: "b", text: "JSON.parse()" },
      { id: "c", text: "JSON.object()" },
      { id: "d", text: "JSON.toString()" }
    ],
    correctOptionId: "a",
    topic: "JavaScript"
  }
];
