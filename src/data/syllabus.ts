import type { CapstoneMilestone, CompetencyPillar, Module } from "@/types";

export const DOCUMENTATION_PHILOSOPHY =
  "A build-first, systems-oriented curriculum that connects foundational understanding with practical implementation, engineering judgement, and independent learning. The programme prioritises conceptual clarity and coherent technical depth over superficial exposure to a large number of tools.";

export const LEARNING_LEVELS = [
  {
    level: "Level 1: Understand",
    capability: "Explain the concept, its purpose, underlying principles and limitations.",
    targetInProgramme: "Core competency target across all 8 phases",
  },
  {
    level: "Level 2: Implement",
    capability:
      "Build and demonstrate a representative working implementation, troubleshoot common problems and evaluate its behaviour.",
    targetInProgramme: "Core competency target across all 8 phases",
  },
  {
    level: "Level 3: Master",
    capability:
      "Optimise, extend, research and engineer complex implementations independently.",
    targetInProgramme: "Longer-term trajectory via capstone, open source & research",
  },
];

export const DESIGN_PRINCIPLES = [
  {
    code: "4.1",
    title: "Build-first learning",
    description:
      "Every major learning phase should produce a practical implementation, an evaluated component or a meaningful engineering deliverable.",
  },
  {
    code: "4.2",
    title: "Connected learning",
    description:
      "Technologies will be introduced in the context of the systems they help construct, rather than as isolated tutorials.",
  },
  {
    code: "4.3",
    title: "Conceptual understanding before framework dependency",
    description:
      "Students should understand retrieval, embeddings, tool execution and agent loops before implementing them through higher-level frameworks.",
  },
  {
    code: "4.4",
    title: "Modern engineering relevance",
    description:
      "Reflects contemporary AI application development, including LLMs, RAG, agentic workflows, coding agents and production-oriented development.",
  },
  {
    code: "4.5",
    title: "Selective technical depth",
    description:
      "Focuses on concepts and technologies providing the greatest value rather than attempting an exhaustive survey of every architecture.",
  },
  {
    code: "4.6",
    title: "Independent learning capability",
    description:
      "Students learn how to navigate documentation, open-source repositories, technical courses and research material independently.",
  },
  {
    code: "4.7",
    title: "Architecture over tool accumulation",
    description:
      "Participants learn when a technology is appropriate, not simply how to use it. The engineering problem must determine the architecture.",
  },
];

export const COMPETENCY_PILLARS: CompetencyPillar[] = [
  {
    id: "pillar-1",
    roman: "Pillar I",
    title: "AI and Machine Learning Foundations",
    subtitle: "Understanding the intelligence behind the applications.",
    competencies: [
      "Machine learning principles",
      "Model training and evaluation",
      "Neural networks and optimisation",
      "Deep learning fundamentals",
      "LLM architecture and inference",
      "Embeddings and model representations",
      "Model selection and adaptation",
    ],
  },
  {
    id: "pillar-2",
    roman: "Pillar II",
    title: "AI Application Engineering",
    subtitle: "Building applications around intelligent models.",
    competencies: [
      "LLM-powered applications",
      "Structured outputs and function calling",
      "Retrieval-Augmented Generation",
      "Knowledge engineering",
      "Tool integration",
      "Agentic AI systems",
      "Workflow orchestration",
      "LangChain and LangGraph",
      "MCP and external service integration",
    ],
  },
  {
    id: "pillar-3",
    roman: "Pillar III",
    title: "Software and Systems Engineering",
    subtitle: "Engineering the infrastructure that makes AI applications usable.",
    competencies: [
      "Python and software development workflows",
      "Git and GitHub",
      "AI-assisted coding",
      "REST APIs and backend development",
      "FastAPI",
      "Databases and data persistence",
      "Testing and debugging",
      "Docker and deployment",
      "Observability and reliability",
    ],
  },
  {
    id: "pillar-4",
    roman: "Pillar IV",
    title: "Engineering Judgement",
    subtitle: "Making technically sound decisions.",
    competencies: [
      "Problem identification",
      "Requirements gathering",
      "Architecture design",
      "Technology and model selection",
      "Evaluation methodology",
      "Cost and latency considerations",
      "Security and responsible AI",
      "Documentation and technical defence",
    ],
  },
];

export const INITIAL_MODULES: Module[] = [
  {
    id: "week-01",
    weekNumber: 1,
    phaseNumber: "Phase I",
    phaseTitle: "Engineering Foundations",
    monthLabel: "Month 1 · Weeks 1–2",
    title: "The AI Engineer's Development Environment",
    specificLearningFocus:
      "Python project structure, environments, command line, Git, GitHub and collaborative workflows.",
    objective:
      "Introduce students to the development environment, programming workflows and collaboration practices used throughout the programme.",
    topics: [
      {
        groupTitle: "Programming and development",
        items: [
          "Python proficiency calibration",
          "Python modules, packages and project structure",
          "Virtual environments and dependency management",
          "Working with files, data and external libraries",
          "Command-line fundamentals",
        ],
      },
      {
        groupTitle: "Version control",
        items: [
          "Git fundamentals",
          "GitHub repositories",
          "Commits, branches and merging",
          "Pull requests and code reviews",
          "Collaborative development workflows",
        ],
      },
      {
        groupTitle: "AI-assisted development",
        items: [
          "Introduction to coding agents",
          "Codex, Cursor and Claude Code as development assistants",
          "Context and task specification",
          "AI-assisted repository exploration",
          "Reviewing generated code",
          "Understanding and validating generated implementations",
        ],
      },
    ],
    technologies: ["Python", "Git", "GitHub", "CLI", "Codex / Cursor / Claude Code"],
    practicalImplementation: [
      "Configure their development environment",
      "Create a GitHub repository",
      "Build a structured Python application",
      "Use a coding agent to assist with development",
      "Review and document generated code",
      "Submit a working implementation through GitHub",
    ],
    deliverable:
      "A structured Python repository with meaningful Git history and documented AI-assisted development.",
    estimatedHours: 6,
    order: 1,
  },
  {
    id: "week-02",
    weekNumber: 2,
    phaseNumber: "Phase I",
    phaseTitle: "Engineering Foundations",
    monthLabel: "Month 1 · Weeks 1–2",
    title: "Software Engineering and Application Interfaces",
    specificLearningFocus:
      "Application structure, APIs, software design practices and working with external services.",
    objective:
      "Establish the software engineering fundamentals required to develop functional AI applications.",
    topics: [
      {
        items: [
          "Modular and maintainable Python",
          "Functions, classes and project organisation",
          "Error handling and debugging",
          "Logging fundamentals",
          "Testing with Pytest",
          "HTTP and REST APIs",
          "Requests and responses",
          "JSON and structured data exchange",
          "Consuming external APIs",
          "NumPy and Pandas essentials",
          "AI-assisted debugging and refactoring",
        ],
      },
    ],
    technologies: ["Python", "Pytest", "REST APIs", "JSON", "NumPy", "Pandas"],
    practicalImplementation: [
      "Develop a Python application that consumes an external API",
      "Process structured data",
      "Handle errors gracefully",
      "Include basic tests",
      "Maintain a documented project structure",
    ],
    deliverable: "A tested, version-controlled application with external API integration.",
    estimatedHours: 6,
    order: 2,
  },
  {
    id: "week-03",
    weekNumber: 3,
    phaseNumber: "Phase II",
    phaseTitle: "Machine Learning Foundations",
    monthLabel: "Month 1 · Weeks 3–4",
    title: "Machine Learning for Engineers",
    specificLearningFocus:
      "Data preparation, supervised learning, model training, evaluation and practical ML workflows.",
    objective:
      "Introduce the principles of machine learning and develop the ability to train and evaluate predictive models.",
    topics: [
      {
        items: [
          "Translating real-world problems into ML problems",
          "Supervised and unsupervised learning",
          "Regression and classification",
          "Dataset preparation",
          "Training, validation and test splits",
          "Feature engineering",
          "Loss functions",
          "Gradient descent and optimisation",
          "Overfitting and underfitting",
          "Generalisation",
          "Evaluation metrics",
          "Error analysis",
          "Scikit-learn workflows",
        ],
      },
    ],
    technologies: ["Scikit-learn", "NumPy", "Pandas", "Python"],
    practicalImplementation: [
      "Select a suitable dataset",
      "Formulate a prediction problem",
      "Train a machine learning model",
      "Evaluate it using appropriate metrics",
      "Compare model performance",
      "Implement a simple learning algorithm from scratch to understand its underlying mechanics",
    ],
    deliverable: "A trained predictive model with documented experiments and evaluation.",
    estimatedHours: 6,
    order: 3,
  },
  {
    id: "week-04",
    weekNumber: 4,
    phaseNumber: "Phase II",
    phaseTitle: "Machine Learning Foundations",
    monthLabel: "Month 1 · Weeks 3–4",
    title: "Neural Networks and Deep Learning",
    specificLearningFocus:
      "Neural network fundamentals, training workflows, optimisation and deep learning implementation.",
    objective:
      "Provide practical understanding of neural network training and pretrained models.",
    topics: [
      {
        items: [
          "Neurons and network layers",
          "Weights and biases",
          "Activation functions",
          "Forward propagation",
          "Backpropagation",
          "Gradient-based optimisation",
          "Introduction to PyTorch",
          "Tensors and automatic differentiation",
          "Datasets and dataloaders",
          "Training loops",
          "GPU-assisted training",
          "Transfer learning",
          "Pretrained models and inference",
        ],
      },
    ],
    technologies: ["PyTorch", "Hugging Face", "Google Colab / GPU"],
    practicalImplementation: [
      "Implement a basic neural network",
      "Train it using PyTorch",
      "Evaluate its performance",
      "Explore a pretrained model",
      "Adapt a pretrained model for a selected task",
    ],
    deliverable: "A trained neural network or adapted pretrained model with documented evaluation.",
    scopeLimitation:
      "This phase does not attempt an exhaustive study of CNNs, RNNs, GANs or every deep learning architecture. Selected architectures may be used as examples, but the priority is understanding training, optimisation and model usage.",
    estimatedHours: 6,
    order: 4,
  },
  {
    id: "week-05",
    weekNumber: 5,
    phaseNumber: "Phase III",
    phaseTitle: "LLM Engineering",
    monthLabel: "Month 2 · Weeks 5–6",
    title: "Large Language Model Foundations",
    specificLearningFocus:
      "LLM architecture, tokenisation, inference, model capabilities and limitations.",
    objective:
      "Introduce the architecture and behaviour of modern language models from an application engineering perspective.",
    topics: [
      {
        items: [
          "Evolution of language models",
          "Tokens and tokenisation",
          "Embeddings",
          "Transformer architecture",
          "Attention mechanisms",
          "Pretraining and post-training",
          "Model inference",
          "Context windows",
          "Decoding and sampling",
          "Open-source and hosted models",
          "Model selection",
          "Prompt and context engineering",
          "Structured outputs",
          "Schema validation",
        ],
      },
    ],
    technologies: ["Open-Source LLMs", "Hosted LLM APIs", "JSON Schema", "Pydantic"],
    practicalImplementation: [
      "Interact with hosted and open-source models",
      "Compare model behaviour",
      "Experiment with structured outputs",
      "Implement schema validation",
      "Build a basic model-backed application",
    ],
    deliverable: "A working LLM application with structured outputs and documented model selection.",
    estimatedHours: 6,
    order: 5,
  },
  {
    id: "week-06",
    weekNumber: 6,
    phaseNumber: "Phase III",
    phaseTitle: "LLM Engineering",
    monthLabel: "Month 2 · Weeks 5–6",
    title: "LLM Application Development",
    specificLearningFocus:
      "Prompting, structured outputs, function calling and building applications with LLM APIs.",
    objective: "Move from individual model calls to usable applications.",
    topics: [
      {
        items: [
          "Model APIs and SDKs",
          "Conversation and message management",
          "Function calling",
          "Tool integration",
          "Structured extraction",
          "Classification and generation",
          "Streaming responses",
          "Application-level prompting",
          "Handling API errors and timeouts",
          "Rate limits and token usage",
          "Basic LLM application architecture",
          "Introduction to orchestration frameworks",
        ],
      },
    ],
    technologies: ["LLM SDKs", "Function Calling", "Streaming APIs", "Pytest"],
    practicalImplementation: [
      "Develop an LLM-powered application using an external model",
      "Accept structured inputs and produce validated outputs",
      "Integrate at least one external function or service",
      "Include basic tests",
    ],
    deliverable: "An LLM-powered application with an external integration.",
    estimatedHours: 6,
    order: 6,
  },
  {
    id: "week-07",
    weekNumber: 7,
    phaseNumber: "Phase IV",
    phaseTitle: "Knowledge and RAG Engineering",
    monthLabel: "Month 2 · Weeks 7–8",
    title: "Retrieval-Augmented Generation",
    specificLearningFocus:
      "Embeddings, document processing, chunking, vector search and grounded generation.",
    objective: "Teach students to ground model outputs in external knowledge.",
    topics: [
      {
        items: [
          "Limitations of standalone LLMs",
          "Retrieval-Augmented Generation architecture",
          "Document ingestion",
          "Data preprocessing",
          "Chunking and metadata",
          "Embedding models",
          "Vector representations",
          "Similarity search",
          "Vector databases",
          "Indexing",
          "Semantic retrieval",
          "Context construction",
          "Grounded generation",
        ],
      },
    ],
    technologies: [
      "Hugging Face",
      "Sentence Transformers",
      "FAISS",
      "Chroma",
      "Embedding & Vector DB Services",
    ],
    practicalImplementation: [
      "Process a document collection",
      "Generate embeddings",
      "Store vector representations",
      "Implement semantic search",
      "Build a basic RAG application",
    ],
    deliverable: "A functioning document-grounded AI application.",
    estimatedHours: 6,
    order: 7,
  },
  {
    id: "week-08",
    weekNumber: 8,
    phaseNumber: "Phase IV",
    phaseTitle: "Knowledge and RAG Engineering",
    monthLabel: "Month 2 · Weeks 7–8",
    title: "Retrieval Quality and Knowledge Engineering",
    specificLearningFocus:
      "Retrieval evaluation, search quality, reranking and knowledge-base design.",
    objective: "Improve retrieval relevance, answer quality and reliability.",
    topics: [
      {
        items: [
          "Retrieval quality",
          "Keyword and semantic retrieval",
          "Hybrid search",
          "Reranking",
          "Query transformation",
          "Context-window management",
          "Source attribution",
          "Grounding and hallucination checks",
          "Retrieval evaluation",
          "Answer-quality evaluation",
          "Introduction to agentic RAG",
        ],
      },
    ],
    technologies: ["Hybrid Search", "Rerankers", "FAISS / Chroma", "RAG Evaluation"],
    practicalImplementation: [
      "Improve a baseline RAG application",
      "Experiment with retrieval configurations",
      "Create an evaluation dataset",
      "Compare retrieval and response quality",
      "Document common failure cases",
    ],
    deliverable: "An evaluated RAG application with a documented improvement process.",
    estimatedHours: 6,
    order: 8,
  },
  {
    id: "week-09",
    weekNumber: 9,
    phaseNumber: "Phase V",
    phaseTitle: "Agentic AI Engineering",
    monthLabel: "Month 3 · Weeks 9–11",
    title: "Foundations of Agentic AI",
    specificLearningFocus:
      "Agent loops, tools, state, planning and the foundations of agentic workflows.",
    objective:
      "Understand how LLMs can interact with tools, execute multi-step workflows and operate within defined environments.",
    topics: [
      {
        items: [
          "From LLM applications to agentic systems",
          "Workflows versus autonomous agents",
          "Components of an agent",
          "Reasoning and task decomposition",
          "Planning",
          "Tool calling",
          "Agent execution loops",
          "Actions and observations",
          "Memory and context",
          "Human-in-the-loop systems",
          "Single-agent and multi-agent architectures",
          "Agent reliability",
          "When not to use an agent",
        ],
      },
    ],
    technologies: ["Tool Calling", "Agent Execution Loops", "Python", "LLM APIs"],
    practicalImplementation: [
      "Implement a basic tool-using agent",
      "Connect it to external functions",
      "Build a multi-step task workflow",
      "Inspect agent execution and failure cases",
    ],
    deliverable: "A basic agentic application with working tool integration.",
    estimatedHours: 6,
    order: 9,
  },
  {
    id: "week-10",
    weekNumber: 10,
    phaseNumber: "Phase V",
    phaseTitle: "Agentic AI Engineering",
    monthLabel: "Month 3 · Weeks 9–11",
    title: "Agent Frameworks and Orchestration",
    specificLearningFocus:
      "Framework-based agent construction, workflow orchestration and stateful execution.",
    objective:
      "Introduce modern frameworks for developing structured, stateful agentic applications.",
    topics: [
      {
        groupTitle: "LangChain",
        items: [
          "Framework overview",
          "Model and tool abstractions",
          "Agent architecture",
          "Tool integration",
          "Structured agent outputs",
        ],
      },
      {
        groupTitle: "LangGraph",
        items: [
          "Graph-based workflow design",
          "Nodes and edges",
          "Shared state",
          "Conditional routing",
          "Stateful execution",
          "Checkpointing",
          "Persistence",
          "Human intervention",
          "Error handling and recovery",
        ],
      },
    ],
    technologies: ["LangChain", "LangGraph", "State Persistence", "Human-in-the-Loop"],
    practicalImplementation: [
      "Implement a stateful LangGraph workflow",
      "Integrate multiple tools",
      "Implement conditional routing",
      "Persist application state",
      "Add a human approval step",
    ],
    deliverable: "A stateful agentic workflow using LangGraph.",
    estimatedHours: 6,
    order: 10,
  },
  {
    id: "week-11",
    weekNumber: 11,
    phaseNumber: "Phase V",
    phaseTitle: "Agentic AI Engineering",
    monthLabel: "Month 3 · Weeks 9–11",
    title: "Advanced Agentic Systems and Interoperability",
    specificLearningFocus:
      "Multi-agent systems, interoperability, MCP and external tool integration.",
    objective:
      "Introduce more complex agent architectures and external interoperability.",
    topics: [
      {
        items: [
          "Multi-agent coordination patterns",
          "Task delegation",
          "Agent communication",
          "Agentic RAG",
          "Model Context Protocol",
          "MCP clients and servers",
          "External service integration",
          "Tool permissions and execution boundaries",
          "Memory management",
          "Agent observability",
          "Reliability and failure handling",
          "Introduction to agent evaluation",
        ],
      },
    ],
    technologies: ["Model Context Protocol (MCP)", "LangGraph", "Agentic RAG", "Observability"],
    practicalImplementation: [
      "Develop a multi-step agentic application",
      "Integrate an external service",
      "Explore an MCP-compatible integration",
      "Implement controlled tool execution",
      "Test failure scenarios",
    ],
    deliverable:
      "An agentic application with orchestration, external integration and documented behaviour.",
    scopeLimitation:
      "Advanced multi-agent architectures and extensive framework comparisons are supplementary. The core priority is understanding and implementing a reliable agent workflow.",
    estimatedHours: 6,
    order: 11,
  },
  {
    id: "week-12",
    weekNumber: 12,
    phaseNumber: "Phase VI",
    phaseTitle: "Evaluation and Reliability",
    monthLabel: "Month 3 · Week 12",
    title: "Evaluation-Driven AI Development",
    specificLearningFocus:
      "Testing, evaluation datasets, reliability, tracing and systematic improvement.",
    objective: "Establish systematic evaluation as a core engineering practice.",
    topics: [
      {
        items: [
          "Why traditional software testing alone is insufficient for AI applications",
          "Evaluation datasets",
          "Test cases and expected behaviour",
          "Model-level and application-level evaluation",
          "RAG evaluation & Retrieval metrics",
          "Agent trajectory evaluation & Tool-use evaluation",
          "Component-level evaluation & End-to-end testing",
          "Error analysis & Regression testing",
          "Tracing and debugging",
          "Latency and cost",
          "Guardrails and output validation",
          "Reliability and responsible AI",
        ],
      },
    ],
    technologies: ["LangSmith", "RAGAS", "Arize Phoenix", "Pytest", "Custom Python Pipelines"],
    practicalImplementation: [
      "Create an evaluation dataset",
      "Establish a baseline",
      "Test their RAG or agentic application",
      "Identify failure patterns",
      "Implement improvements",
      "Compare performance before and after modification",
    ],
    deliverable:
      "An evaluation report containing test cases, performance measurements, failure analysis and improvement evidence.",
    estimatedHours: 6,
    order: 12,
  },
  {
    id: "week-13",
    weekNumber: 13,
    phaseNumber: "Phase VII",
    phaseTitle: "Production AI Engineering",
    monthLabel: "Month 4 · Weeks 13–14",
    title: "Backend Engineering for AI Applications",
    specificLearningFocus:
      "Backend architecture, APIs, persistence and integrating AI components into services.",
    objective:
      "Teach students how to integrate AI components into maintainable backend services.",
    topics: [
      {
        items: [
          "Backend architecture",
          "REST API design",
          "FastAPI",
          "Request and response validation",
          "Pydantic",
          "Asynchronous operations",
          "Streaming",
          "Database fundamentals",
          "SQL and data persistence",
          "User sessions and application state",
          "Authentication and authorisation fundamentals",
          "Environment variables and secrets management",
          "Integrating models, RAG and agentic workflows into backend services",
        ],
      },
    ],
    technologies: ["FastAPI", "Pydantic", "SQLite / PostgreSQL", "Async Python", "REST"],
    practicalImplementation: [
      "Build an AI backend using FastAPI",
      "Integrate an AI component",
      "Connect a database where appropriate",
      "Expose application functionality through API endpoints",
      "Test the service",
    ],
    deliverable: "A functioning AI backend with documented endpoints and basic tests.",
    estimatedHours: 6,
    order: 13,
  },
  {
    id: "week-14",
    weekNumber: 14,
    phaseNumber: "Phase VII",
    phaseTitle: "Production AI Engineering",
    monthLabel: "Month 4 · Weeks 13–14",
    title: "Deployment, Operations and Reliability",
    specificLearningFocus:
      "Containerisation, deployment, monitoring, operational concerns and reliability.",
    objective: "Move from local development to deployed AI applications.",
    topics: [
      {
        items: [
          "Application deployment",
          "Docker fundamentals & Containerisation",
          "Cloud infrastructure concepts & Deployment platforms",
          "CI/CD fundamentals & Automated testing and build pipelines",
          "Logging and monitoring",
          "Observability and tracing",
          "API security & Rate limiting",
          "Latency and cost optimisation",
          "Model inference considerations",
          "Failure handling & Maintenance and reliability",
        ],
      },
    ],
    technologies: ["Docker", "CI/CD", "Cloud Hosting", "Logging & Tracing", "FastAPI"],
    practicalImplementation: [
      "Containerise an application",
      "Deploy it using an appropriate platform",
      "Configure environment variables",
      "Implement logging",
      "Demonstrate an externally accessible application",
    ],
    deliverable: "A deployed AI application with operational documentation.",
    estimatedHours: 6,
    order: 14,
  },
  {
    id: "week-15",
    weekNumber: 15,
    phaseNumber: "Phase VIII",
    phaseTitle: "System Design and Integration",
    monthLabel: "Month 4 · Weeks 15–16",
    title: "AI System Design and Architecture",
    specificLearningFocus:
      "Requirements, architecture decisions, system components, trade-offs and design.",
    objective:
      "Develop engineering judgement and the ability to translate real-world requirements into technical architectures.",
    topics: [
      {
        items: [
          "Problem identification & Requirements gathering",
          "Technical specification & Identifying AI suitability",
          "Choosing between conventional software, predictive ML, LLMs, RAG and agents",
          "Model and framework selection",
          "System architecture & Component boundaries",
          "Data flow, API and database architecture",
          "Integration design",
          "Cost and latency trade-offs",
          "Scalability and maintainability",
          "Security, privacy and Responsible AI",
          "Technical documentation",
        ],
      },
    ],
    technologies: ["System Architecture", "Technical Specs", "Trade-off Analysis"],
    practicalImplementation: [
      "Select a capstone problem",
      "Develop a technical specification",
      "Create a system architecture diagram",
      "Identify system components",
      "Define evaluation criteria",
      "Defend their technology choices",
    ],
    deliverable: "A reviewed technical specification and system architecture.",
    estimatedHours: 6,
    order: 15,
  },
  {
    id: "week-16",
    weekNumber: 16,
    phaseNumber: "Phase VIII",
    phaseTitle: "System Design and Integration",
    monthLabel: "Month 4 · Weeks 15–16",
    title: "Integration Engineering and Capstone Preparation",
    specificLearningFocus:
      "End-to-end integration, documentation, validation and preparation for independent capstone work.",
    objective:
      "Consolidate learning and prepare students for independent project development.",
    topics: [
      {
        items: [
          "End-to-end system integration",
          "Connecting models, retrieval, tools and backend services",
          "Integration testing & Debugging",
          "Evaluation review & Deployment readiness",
          "Documentation standards & GitHub repository standards",
          "Technical presentation",
          "Capstone planning and milestones",
        ],
      },
    ],
    technologies: ["End-to-End Integration", "GitHub Standards", "Integration Testing"],
    practicalImplementation: [
      "Integrate a selected AI application",
      "Conduct an engineering review",
      "Present their implementation",
      "Prepare the capstone repository",
      "Submit a development roadmap",
    ],
    deliverable:
      "An integrated application prototype or integration milestone, with a reviewed capstone proposal.",
    estimatedHours: 6,
    order: 16,
  },
];

export const CAPSTONE_SCHEDULE: CapstoneMilestone[] = [
  {
    weekLabel: "Capstone Week 1 (Month 5)",
    milestone: "Problem definition, requirements and architecture",
  },
  {
    weekLabel: "Capstone Week 2 (Month 5)",
    milestone: "Core implementation and AI integration",
  },
  {
    weekLabel: "Capstone Week 3 (Month 6)",
    milestone: "Evaluation, debugging, deployment and documentation",
  },
  {
    weekLabel: "Capstone Week 4 (Month 6)",
    milestone: "Final demonstration, report and technical defence",
  },
];

export const CAPSTONE_CATEGORIES = [
  "Predictive ML applications",
  "Knowledge-grounded AI assistants",
  "Agentic automation systems",
  "Intelligent document-processing applications",
  "AI-powered decision-support systems",
  "Multimodal AI applications",
  "Engineering and industrial AI applications",
  "Educational AI applications",
  "Healthcare and logistics support applications",
  "Agriculture and environmental AI applications",
];

export const CAPSTONE_DELIVERABLES = [
  "Problem specification and intended outcomes",
  "Technical architecture and design justification",
  "Structured GitHub repository",
  "Meaningful development history",
  "Working AI implementation",
  "Model or application evaluation evidence",
  "Deployed application or demonstrable deployment",
  "Technical documentation",
  "Demonstration video and final presentation",
  "Individual technical defence",
];

export const ASSESSMENT_DISTRIBUTION = [
  { component: "Weekly practical assignments", weight: 20 },
  { component: "Phase-wise implementation deliverables", weight: 20 },
  { component: "Technical reviews and understanding checks", weight: 10 },
  { component: "Independent capstone implementation", weight: 25 },
  { component: "Capstone evaluation, deployment and documentation", weight: 15 },
  { component: "Individual technical defence", weight: 10 },
];
