/**
 * PROJECTS DATA
 * Add, remove, or edit projects here.
 * status: "completed" | "in-progress" | "planning" | "archived"
 * category: "web" | "software" | "ai-ml" | "ui-ux" | "experiment" | "other"
 */

const PROJECTS_DATA = [
  {
    id: "project-01",
    featured: true,
    title: "Project One",
    subtitle: "A full-stack web application",
    shortDescription: "A modern, full-stack web application that solves [problem]. Built with performance and accessibility in mind.",
    description: `This project was born from a personal need to [solve a specific problem]. I designed and developed it from scratch — from initial wireframes to a deployed, production-ready application.

    The goal was to create something that felt effortless to use, while handling complex data operations under the hood. Special attention was paid to performance, accessibility, and mobile experience.`,
    image: "assets/projects/project-01.jpg",
    images: [
      "assets/projects/project-01-1.jpg",
      "assets/projects/project-01-2.jpg",
      "assets/projects/project-01-3.jpg"
    ],
    category: "web",
    tags: ["JavaScript", "Node.js", "MongoDB", "CSS3"],
    status: "completed",
    featured: true,
    year: "2024",
    duration: "3 months",
    role: "Full-Stack Developer",
    team: "Solo project",
    problem: "Describe the specific problem this project solves. What gap existed, and why was it worth solving?",
    solution: "Describe your solution approach. How did you think about the architecture, user flows, and technology choices?",
    process: "Walk through the development process — from research and planning, to design, development, testing, and deployment.",
    challenges: "Describe the main technical or design challenges you encountered.",
    keyFeatures: [
      "Feature one — describe what it does and why it matters",
      "Feature two — authentication and authorization system",
      "Feature three — real-time data updates",
      "Feature four — fully responsive mobile interface",
      "Feature five — performance-optimized image loading"
    ],
    lessonsLearned: "Describe what you learned from building this project.",
    futureImprovements: "What would you improve or add if you continued developing it?",
    techStack: ["JavaScript", "Node.js", "Express.js", "MongoDB", "CSS3", "HTML5"],
    liveUrl: "#",
    githubUrl: "#",
    caseStudyUrl: "project-details.html?id=project-01"
  },
  {
    id: "project-02",
    featured: true,
    title: "Project Two",
    subtitle: "UI/UX Design & Frontend",
    shortDescription: "A beautifully designed interface focused on exceptional user experience and clean aesthetics.",
    description: `This project focused on creating a premium user interface for [application type]. The design process was research-driven, beginning with user flows and wireframes before moving to high-fidelity designs and final development.`,
    image: "assets/projects/project-02.jpg",
    images: [
      "assets/projects/project-02-1.jpg",
      "assets/projects/project-02-2.jpg"
    ],
    category: "ui-ux",
    tags: ["Figma", "CSS3", "JavaScript", "HTML5"],
    status: "completed",
    year: "2024",
    duration: "6 weeks",
    role: "UI/UX Designer & Frontend Developer",
    team: "Solo project",
    problem: "Describe the design challenge.",
    solution: "Describe your design decisions and reasoning.",
    process: "Walk through the design process.",
    challenges: "Describe design or technical challenges.",
    keyFeatures: [
      "Custom design system with tokens",
      "Animated micro-interactions",
      "Responsive across all screen sizes",
      "WCAG 2.1 AA accessibility compliant",
      "Dark and light mode"
    ],
    lessonsLearned: "What design lessons did this project teach you?",
    futureImprovements: "What would you refine in the next iteration?",
    techStack: ["Figma", "HTML5", "CSS3", "JavaScript"],
    liveUrl: "#",
    githubUrl: "#",
    caseStudyUrl: "project-details.html?id=project-02"
  },
  {
    id: "project-03",
    featured: true,
    title: "Project Three",
    subtitle: "AI / Machine Learning Experiment",
    shortDescription: "An exploratory project applying machine learning to [problem domain], demonstrating practical AI integration.",
    description: `Curious about the practical side of machine learning, I built this project to explore [specific ML concept or application]. It demonstrates how AI tools can be integrated into real applications.`,
    image: "assets/projects/project-03.jpg",
    images: ["assets/projects/project-03-1.jpg"],
    category: "ai-ml",
    tags: ["Python", "Machine Learning", "JavaScript", "API"],
    status: "in-progress",
    year: "2024",
    duration: "Ongoing",
    role: "Developer",
    team: "Solo project",
    problem: "What problem does this ML project address?",
    solution: "What approach did you take? What model or algorithm, and why?",
    process: "How did you collect data, train, and evaluate the model?",
    challenges: "What was technically challenging?",
    keyFeatures: [
      "Data preprocessing pipeline",
      "Model training and evaluation",
      "Frontend integration via API",
      "Interactive demonstration interface"
    ],
    lessonsLearned: "What did you learn about ML in practice?",
    futureImprovements: "How would you improve the model or expand the project?",
    techStack: ["Python", "JavaScript", "REST API", "HTML5", "CSS3"],
    liveUrl: "#",
    githubUrl: "#",
    caseStudyUrl: "project-details.html?id=project-03"
  },
  {
    id: "project-04",
    featured: false,
    title: "Project Four",
    subtitle: "Creative Experiment",
    shortDescription: "A creative technical experiment exploring CSS animations, generative art, or interactive canvas.",
    description: "A playground project exploring [creative concept]. This was built purely for fun and learning — no constraints, just creativity.",
    image: "assets/projects/project-04.jpg",
    images: [],
    category: "experiment",
    tags: ["CSS3", "JavaScript", "Canvas API"],
    status: "completed",
    year: "2024",
    duration: "1 week",
    role: "Developer & Designer",
    team: "Solo",
    problem: "Describe the creative challenge or curiosity that drove this experiment.",
    solution: "What technique or approach did you use?",
    process: "How did you build it?",
    challenges: "What was technically tricky?",
    keyFeatures: ["Interactive visual experience", "Pure CSS/JS — no libraries", "Mobile compatible"],
    lessonsLearned: "What creative or technical insight did you gain?",
    futureImprovements: "What would you explore next?",
    techStack: ["HTML5", "CSS3", "JavaScript"],
    liveUrl: "#",
    githubUrl: "#",
    caseStudyUrl: "project-details.html?id=project-04"
  },
  {
    id: "project-05",
    featured: false,
    title: "Project Five",
    subtitle: "Software Application",
    shortDescription: "A desktop or cross-platform software application solving [problem] for [user type].",
    description: "Built to explore [software concept], this application demonstrates [capability or technique].",
    image: "assets/projects/project-05.jpg",
    images: [],
    category: "software",
    tags: ["Python", "SQL", "Desktop"],
    status: "planning",
    year: "2024",
    duration: "In planning",
    role: "Developer",
    team: "Solo",
    problem: "What problem does this software solve?",
    solution: "What is your planned approach?",
    process: "What is the development plan?",
    challenges: "What do you anticipate will be challenging?",
    keyFeatures: ["Feature one", "Feature two", "Feature three"],
    lessonsLearned: "N/A — in planning",
    futureImprovements: "This is a planned project.",
    techStack: ["Python", "SQLite", "Tkinter"],
    liveUrl: null,
    githubUrl: "#",
    caseStudyUrl: null
  },
  {
    id: "project-06",
    featured: false,
    title: "Project Six",
    subtitle: "Open Source Contribution",
    shortDescription: "A contribution to an open-source project — adding a feature, fixing bugs, or improving documentation.",
    description: "Contributing to open source is one of the best ways to learn from real codebases and collaborate with experienced developers.",
    image: "assets/projects/project-06.jpg",
    images: [],
    category: "other",
    tags: ["Open Source", "Collaboration"],
    status: "completed",
    year: "2024",
    duration: "Ongoing",
    role: "Contributor",
    team: "Open Source Community",
    problem: "What problem in the open source project did you help address?",
    solution: "What did you contribute?",
    process: "How did you approach the contribution?",
    challenges: "What was challenging about contributing to an existing codebase?",
    keyFeatures: ["Bug fix or feature addition", "Documentation improvement", "Code review participation"],
    lessonsLearned: "What did contributing to open source teach you?",
    futureImprovements: "What other contributions are you planning?",
    techStack: ["Varies by project"],
    liveUrl: "#",
    githubUrl: "#",
    caseStudyUrl: null
  }
];

// Current project status
const PROJECT_STATUS = {
  currentlyBuilding: {
    title: "Personal Website",
    description: "This very website — building a complete personal digital presence from scratch.",
    progress: 85,
    technologies: ["HTML5", "CSS3", "JavaScript"],
    nextMilestone: "Deploy to production"
  },
  recentlyCompleted: {
    title: "Project One",
    description: "Full-stack web application — described above.",
    completedDate: "2024"
  },
  upcoming: [
    "AI-powered productivity tool",
    "Design system component library",
    "Mobile-first web application"
  ]
};
