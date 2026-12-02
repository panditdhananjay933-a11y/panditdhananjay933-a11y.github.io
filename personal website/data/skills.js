/**
 * SKILLS DATA
 * Levels: "learning" | "familiar" | "comfortable" | "proficient" | "experienced"
 */

const SKILLS_DATA = {
  categories: [
    {
      id: "languages",
      label: "Languages",
      icon: "code",
      skills: [
        { name: "JavaScript", level: "proficient",   icon: "devicon-javascript-plain colored" },
        { name: "Python",     level: "comfortable",  icon: "devicon-python-plain colored"     },
        { name: "HTML5",      level: "experienced",  icon: "devicon-html5-plain colored"      },
        { name: "CSS3",       level: "experienced",  icon: "devicon-css3-plain colored"       },
        { name: "TypeScript", level: "comfortable",  icon: "devicon-typescript-plain colored" },
        { name: "SQL",        level: "comfortable",  icon: "devicon-mysql-plain colored"      },
        { name: "Java",       level: "familiar",     icon: "devicon-java-plain colored"       },
        { name: "C++",        level: "familiar",     icon: "devicon-cplusplus-plain colored"  }
      ]
    },
    {
      id: "frontend",
      label: "Frontend",
      icon: "monitor",
      skills: [
        { name: "React",        level: "comfortable",  icon: "devicon-react-original colored"    },
        { name: "Vue.js",       level: "familiar",     icon: "devicon-vuejs-plain colored"        },
        { name: "Sass/SCSS",    level: "proficient",   icon: "devicon-sass-original colored"      },
        { name: "Tailwind CSS", level: "comfortable",  icon: "devicon-tailwindcss-plain colored"  },
        { name: "Webpack",      level: "familiar",     icon: "devicon-webpack-plain colored"       },
        { name: "Figma",        level: "comfortable",  icon: "devicon-figma-plain colored"         }
      ]
    },
    {
      id: "backend",
      label: "Backend",
      icon: "server",
      skills: [
        { name: "Node.js",    level: "comfortable",  icon: "devicon-nodejs-plain colored"     },
        { name: "Express.js", level: "comfortable",  icon: "devicon-express-original colored" },
        { name: "Django",     level: "familiar",     icon: "devicon-django-plain colored"     },
        { name: "REST APIs",  level: "proficient",   icon: "devicon-fastapi-plain colored"    },
        { name: "GraphQL",    level: "learning",     icon: "devicon-graphql-plain colored"    }
      ]
    },
    {
      id: "database",
      label: "Database",
      icon: "database",
      skills: [
        { name: "MongoDB",    level: "comfortable",  icon: "devicon-mongodb-plain colored"    },
        { name: "PostgreSQL", level: "comfortable",  icon: "devicon-postgresql-plain colored" },
        { name: "MySQL",      level: "familiar",     icon: "devicon-mysql-plain colored"      },
        { name: "Firebase",   level: "familiar",     icon: "devicon-firebase-plain colored"   },
        { name: "Redis",      level: "learning",     icon: "devicon-redis-plain colored"      }
      ]
    },
    {
      id: "tools",
      label: "Tools & DevOps",
      icon: "tool",
      skills: [
        { name: "Git",        level: "proficient",  icon: "devicon-git-plain colored"    },
        { name: "GitHub",     level: "proficient",  icon: "devicon-github-original"      },
        { name: "Docker",     level: "familiar",    icon: "devicon-docker-plain colored" },
        { name: "Linux",      level: "comfortable", icon: "devicon-linux-plain colored"  },
        { name: "VS Code",    level: "experienced", icon: "devicon-vscode-plain colored" },
        { name: "Postman",    level: "comfortable", icon: "devicon-postman-plain colored"}
      ]
    },
    {
      id: "softskills",
      label: "Soft Skills",
      icon: "users",
      skills: [
        { name: "Problem Solving",      level: "proficient",  icon: null },
        { name: "Team Collaboration",   level: "proficient",  icon: null },
        { name: "Communication",        level: "proficient",  icon: null },
        { name: "Adaptability",         level: "experienced", icon: null },
        { name: "Attention to Detail",  level: "experienced", icon: null },
        { name: "Time Management",      level: "comfortable", icon: null }
      ]
    }
  ],

  // Level descriptions shown in tooltips
  levelDescriptions: {
    learning:    "Currently exploring and studying",
    familiar:    "Have worked with it; building confidence",
    comfortable: "Can use it independently on projects",
    proficient:  "Regularly use it; know it well",
    experienced: "Deep, long-term hands-on experience"
  }
};
