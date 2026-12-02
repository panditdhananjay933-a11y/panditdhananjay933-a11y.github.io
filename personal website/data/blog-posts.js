/**
 * BLOG POSTS DATA
 * ⚠️  Replace with real articles you write.
 * These are sample draft placeholders.
 */

const BLOG_POSTS_DATA = [
  {
    id: "post-01",
    title: "What I Learned Building My First Full-Stack Application",
    slug: "lessons-first-fullstack-app",
    excerpt: "Building a complete full-stack application for the first time teaches you more than any tutorial ever could. Here's what surprised me most.",
    content: "DRAFT — write your full article here.",
    category: "learning",
    tags: ["JavaScript", "Node.js", "Full-Stack", "Learning"],
    readTime: "7 min read",
    publishedDate: "Draft",
    featured: true,
    image: "assets/blog/post-01.jpg",
    status: "draft"   // "published" | "draft"
  },
  {
    id: "post-02",
    title: "CSS Tricks I Use Every Week",
    slug: "css-tricks-every-week",
    excerpt: "A collection of CSS techniques I keep returning to on every project — things that actually save time and make code cleaner.",
    content: "DRAFT — write your full article here.",
    category: "web-development",
    tags: ["CSS", "Frontend", "Tips"],
    readTime: "5 min read",
    publishedDate: "Draft",
    featured: false,
    image: "assets/blog/post-02.jpg",
    status: "draft"
  },
  {
    id: "post-03",
    title: "My Current Learning Stack and Why",
    slug: "current-learning-stack",
    excerpt: "What I'm studying right now, why I chose these technologies, and how I'm structuring my learning. A transparent look at my growth as a developer.",
    content: "DRAFT — write your full article here.",
    category: "career",
    tags: ["Learning", "Career", "Developer Journey"],
    readTime: "6 min read",
    publishedDate: "Draft",
    featured: false,
    image: "assets/blog/post-03.jpg",
    status: "draft"
  },
  {
    id: "post-04",
    title: "Understanding JavaScript Promises From Scratch",
    slug: "javascript-promises-from-scratch",
    excerpt: "Promises confused me for a long time. Here's the mental model that finally made them click — with real examples.",
    content: "DRAFT — write your full article here.",
    category: "programming",
    tags: ["JavaScript", "Async", "Tutorial"],
    readTime: "9 min read",
    publishedDate: "Draft",
    featured: true,
    image: "assets/blog/post-04.jpg",
    status: "draft"
  },
  {
    id: "post-05",
    title: "Building With AI: First Impressions",
    slug: "building-with-ai-first-impressions",
    excerpt: "My honest experience integrating AI tools into my development workflow — what actually helps, what hypes, and what surprises me.",
    content: "DRAFT — write your full article here.",
    category: "technology",
    tags: ["AI", "Tools", "Productivity"],
    readTime: "8 min read",
    publishedDate: "Draft",
    featured: false,
    image: "assets/blog/post-05.jpg",
    status: "draft"
  }
];

const BLOG_CATEGORIES = [
  { id: "all",             label: "All Articles" },
  { id: "web-development", label: "Web Development" },
  { id: "programming",     label: "Programming" },
  { id: "technology",      label: "Technology" },
  { id: "ai-ml",           label: "AI & Machine Learning" },
  { id: "learning",        label: "Learning Journey" },
  { id: "career",          label: "Career" }
];
