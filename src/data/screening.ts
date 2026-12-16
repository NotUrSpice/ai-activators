import type { Question, ScreeningConfig } from "@/types";

export const INITIAL_SCREENING_CONFIG: ScreeningConfig = {
  title: "AI Activators Cohort 01 — Diagnostic Screening Assessment",
  durationMinutes: 30,
  totalQuestions: 10,
  passingPercentage: 60,
  isWindowOpen: true,
  windowLabel: "10–12 Jan 2027 · Screening Window Active (Demo Mode)",
  instructions: [
    "This 10-question diagnostic evaluates programming logic, foundational probability/math reasoning, systems thinking, and practical AI engineering judgement.",
    "Prior Machine Learning or deep learning framework experience is NOT required to pass.",
    "You have 30 minutes to complete the assessment. You can navigate freely using the Question Palette and flag items with 'Mark for Review'.",
    "This is a frontend simulation for Cohort 01 screening demonstration — answers and scores are stored locally in your browser.",
  ],
};

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: "q-01",
    category: "Python & Logic",
    difficulty: "Foundational",
    prompt:
      "What will the following Python function return when called as `transform([1, 2, 3, 4])`?",
    codeSnippet: `def transform(nums):
    result = []
    for n in nums:
        if n % 2 == 0:
            result.append(n * n)
        else:
            result.append(n + 1)
    return result`,
    options: ["[2, 4, 4, 16]", "[1, 4, 3, 16]", "[2, 2, 4, 4]", "[2, 4, 6, 8]"],
    correctOptionIndex: 0,
    explanation:
      "Odd numbers (1, 3) become n + 1 -> (2, 4). Even numbers (2, 4) become n * n -> (4, 16). Output is [2, 4, 4, 16].",
  },
  {
    id: "q-02",
    category: "Python & Logic",
    difficulty: "Applied",
    prompt:
      "Why is using a virtual environment (`venv` or `uv`) critical before installing packages for an AI project?",
    options: [
      "It isolates project dependencies so conflicting library versions across projects do not break your system Python.",
      "It automatically converts Python code into compiled C binaries for GPU execution.",
      "It bypasses the need for Git and version control entirely.",
      "It stores API keys securely in encrypted hardware registers.",
    ],
    correctOptionIndex: 0,
    explanation:
      "Virtual environments isolate package dependencies per project, preventing version conflicts between frameworks like PyTorch, FastAPI, or LangChain.",
  },
  {
    id: "q-03",
    category: "Systems & APIs",
    difficulty: "Foundational",
    prompt:
      "When integrating an external LLM or REST API into a production Python service, what is the primary purpose of setting request timeouts and schema validation (e.g., Pydantic)?",
    options: [
      "To prevent hanging connections and guarantee downstream components receive predictable, typed data structures.",
      "To increase the parameter count of the underlying language model.",
      "To allow the frontend to connect directly to the database without authentication.",
      "To bypass HTTP status codes during network failures.",
    ],
    correctOptionIndex: 0,
    explanation:
      "Timeouts bound latency on external network failures, while schema validation catches malformed or hallucinated payloads before they corrupt downstream logic.",
  },
  {
    id: "q-04",
    category: "Math & Probability",
    difficulty: "Foundational",
    prompt:
      "A binary classifier evaluates 100 student submissions: 20 truly qualify and 80 do not. If the model flags 25 submissions as qualified, and 15 of those 25 truly qualify, what is its precision?",
    options: ["60% (15 / 25)", "75% (15 / 20)", "25% (25 / 100)", "80% (80 / 100)"],
    correctOptionIndex: 0,
    explanation:
      "Precision = True Positives / Total Predicted Positives = 15 / 25 = 0.60 (60%). Recall is 15 / 20 = 75%.",
  },
  {
    id: "q-05",
    category: "Math & Probability",
    difficulty: "Analytical",
    prompt:
      "During model training, your training loss keeps dropping close to zero while validation loss starts rising steadily after epoch 8. What is happening, and what is the first sound engineering response?",
    options: [
      "The model is overfitting; inspect data leakage, apply regularisation/early stopping, or gather more diverse training examples.",
      "The model is underfitting; remove all validation data so it trains faster.",
      "The GPU has run out of memory; switch from JSON to CSV.",
      "Gradient descent has reached the global optimum of generalisation.",
    ],
    correctOptionIndex: 0,
    explanation:
      "Diverging training vs. validation loss is the classic signature of overfitting — memorising training noise rather than learning generalisable patterns.",
  },
  {
    id: "q-06",
    category: "AI Engineering",
    difficulty: "Applied",
    prompt:
      "A campus support assistant needs to answer questions strictly from CET's updated 2027 academic handbook (which changes every semester). Which architecture is most appropriate before considering model fine-tuning?",
    options: [
      "Retrieval-Augmented Generation (RAG) indexing the handbook with source attribution.",
      "Training a new transformer language model from scratch every semester.",
      "Hardcoding all handbook paragraphs inside the React frontend bundle.",
      "Increasing the LLM sampling temperature to 2.0.",
    ],
    correctOptionIndex: 0,
    explanation:
      "RAG grounds LLM responses in external, frequently updated documents with verifiable source attribution — far cheaper and more accurate than retraining.",
  },
  {
    id: "q-07",
    category: "AI Engineering",
    difficulty: "Analytical",
    prompt:
      "According to sound AI system design principles, when should you prefer a deterministic workflow or conventional software over an autonomous agent?",
    options: [
      "When the task steps are fixed, predictable, and well-defined, so reliability, latency, and cost matter more than open-ended planning.",
      "Whenever the application uses Python instead of JavaScript.",
      "Never — autonomous multi-agent loops should always wrap every API call.",
      "Only when there is no internet connection available.",
    ],
    correctOptionIndex: 0,
    explanation:
      "Principle 4.7 (Architecture over tool accumulation): not every problem needs an agent. Deterministic code or fixed workflows are faster, cheaper, and easier to test when steps are known.",
  },
  {
    id: "q-08",
    category: "Systems & APIs",
    difficulty: "Applied",
    prompt:
      "In a Git collaborative workflow for a team of 4 students, what is the cleanest practice before merging a new feature branch into `main`?",
    options: [
      "Open a Pull Request, run automated tests (e.g., Pytest), review diffs — especially any AI-generated code — and resolve conflicts.",
      "Force-push directly to `main` (`git push --force`) so commit history stays short.",
      "Share zipped folders over WhatsApp and manually overwrite files on one laptop.",
      "Delete all unit tests so the merge check finishes immediately.",
    ],
    correctOptionIndex: 0,
    explanation:
      "Pull requests with test verification and human review of generated code ensure accountability and prevent breaking shared builds.",
  },
  {
    id: "q-09",
    category: "Math & Probability",
    difficulty: "Applied",
    prompt:
      "Why do cosine similarity and vector embeddings enable semantic search where keyword search (`CTRL+F`) fails?",
    options: [
      "Embeddings map semantically related phrases (e.g., 'internship stipend' and 'placement compensation') near each other in vector space.",
      "Cosine similarity compresses PDFs into lossless PNG images.",
      "Vector databases bypass the need for tokenisation in all cases.",
      "Embeddings guarantee 100% factual accuracy without retrieval evaluation.",
    ],
    correctOptionIndex: 0,
    explanation:
      "Dense embeddings encode semantic meaning geometrically, allowing similarity search to match intent even when exact keywords differ.",
  },
  {
    id: "q-10",
    category: "AI Engineering",
    difficulty: "Analytical",
    prompt:
      "You used an AI coding assistant to generate a FastAPI endpoint for your cohort project. What makes this valid under AI Activators' AI-assisted development policy?",
    options: [
      "Reviewing the diff, running tests, validating outputs, maintaining clean Git history, and being able to explain and defend the implementation.",
      "Copying and pasting the output without reading it as long as the page loads once.",
      "Removing all error handling so tracebacks stay hidden.",
      "Submitting the prompt text instead of the code repository.",
    ],
    correctOptionIndex: 0,
    explanation:
      "The syllabus explicitly promotes effective AI-assisted engineering: understanding, reviewing, testing, validating, and defending every submitted line.",
  },
];
