/**
 * EXPERIENCE, EDUCATION & CERTIFICATIONS DATA
 */

const EXPERIENCE_DATA = [
  {
    id: "exp-01",
    type: "work",           // "work" | "internship" | "freelance" | "volunteer"
    title: "Your Job Title",
    organization: "Company / Organization Name",
    location: "City, Country (or Remote)",
    startDate: "Month Year",
    endDate: "Present",     // or "Month Year"
    current: true,
    description: "Describe your responsibilities, what you built, and the impact of your work. Use specific, honest details. Avoid generic filler.",
    skills: ["JavaScript", "React", "Node.js", "Team Collaboration"],
    achievements: [
      "Achievement one — be specific and honest",
      "Achievement two — describe a real contribution"
    ]
  },
  {
    id: "exp-02",
    type: "internship",
    title: "Intern / Junior Developer",
    organization: "Company Name",
    location: "City, Country",
    startDate: "Month Year",
    endDate: "Month Year",
    current: false,
    description: "Describe what you worked on and learned during this internship.",
    skills: ["HTML", "CSS", "JavaScript", "Git"],
    achievements: [
      "Built and deployed a feature for the team",
      "Learned industry development practices"
    ]
  },
  {
    id: "exp-03",
    type: "freelance",
    title: "Freelance Web Developer",
    organization: "Independent",
    location: "Remote",
    startDate: "Month Year",
    endDate: "Present",
    current: true,
    description: "Designing and developing websites and web applications for clients. Handling full project lifecycle from requirements gathering to deployment.",
    skills: ["HTML", "CSS", "JavaScript", "Client Communication"],
    achievements: [
      "Completed [X] client projects",
      "Helped clients establish their online presence"
    ]
  }
];

const EDUCATION_DATA = [
  {
    id: "edu-01",
    degree: "Bachelor of Science",
    field: "Computer Science / Software Engineering",
    institution: "University Name",
    location: "City, Country",
    startDate: "Year",
    endDate: "Year (or Expected Year)",
    current: false,
    gpa: null,              // e.g. "3.8/4.0" — only include if accurate
    description: "Describe relevant coursework, focus areas, and academic projects.",
    relevantCourses: [
      "Data Structures & Algorithms",
      "Database Systems",
      "Web Development",
      "Software Engineering",
      "Machine Learning",
      "Computer Networks"
    ],
    achievements: [
      "Relevant academic achievement — only include if real"
    ]
  },
  {
    id: "edu-02",
    degree: "High School Diploma",
    field: "Science / Mathematics",
    institution: "School Name",
    location: "City, Country",
    startDate: "Year",
    endDate: "Year",
    current: false,
    gpa: null,
    description: "Brief description of relevant high school background.",
    relevantCourses: ["Mathematics", "Physics", "Computer Science"],
    achievements: []
  }
];

const CERTIFICATIONS_DATA = [
  {
    id: "cert-01",
    title: "Certification Name",
    issuer: "Issuing Organization",
    date: "Month Year",
    expiry: null,           // or "Month Year" if it expires
    credentialId: null,     // include if you have one
    credentialUrl: "#",
    image: "assets/certificates/cert-01.jpg",
    category: "development",   // "development" | "design" | "cloud" | "data" | "other"
    description: "Briefly describe what this certification covers and what it demonstrates.",
    skills: ["Skill one", "Skill two"]
  },
  {
    id: "cert-02",
    title: "Another Certification",
    issuer: "Issuing Organization",
    date: "Month Year",
    expiry: null,
    credentialId: null,
    credentialUrl: "#",
    image: "assets/certificates/cert-02.jpg",
    category: "design",
    description: "Describe the certification.",
    skills: ["Design", "UX Research"]
  },
  {
    id: "cert-03",
    title: "Workshop / Training Name",
    issuer: "Organization",
    date: "Month Year",
    expiry: null,
    credentialId: null,
    credentialUrl: null,
    image: null,
    category: "other",
    description: "Describe the training or workshop.",
    skills: ["Topic covered"]
  }
];

const LEARNING_DATA = [
  {
    id: "learn-01",
    topic: "Advanced TypeScript",
    category: "development",
    reason: "To write more reliable, maintainable, large-scale JavaScript applications.",
    status: "practicing",   // "exploring" | "learning" | "practicing" | "building" | "completed"
    progress: 65,
    resource: "Official TypeScript docs + Matt Pocock's Total TypeScript",
    relatedProject: null
  },
  {
    id: "learn-02",
    topic: "Cloud Architecture (AWS)",
    category: "devops",
    reason: "To understand how to design, deploy, and scale production applications.",
    status: "learning",
    progress: 40,
    resource: "AWS free tier + documentation",
    relatedProject: null
  },
  {
    id: "learn-03",
    topic: "Machine Learning Fundamentals",
    category: "ai-ml",
    reason: "To understand practical ML and explore AI-powered features in applications.",
    status: "exploring",
    progress: 30,
    resource: "fast.ai + Kaggle",
    relatedProject: "project-03"
  }
];
