const domains = [
  { id: "software-engineering", name: "Software Engineering", icon: "💻", color: "#6366f1", description: "Build scalable apps & systems", avgSalary: "₹8–25 LPA", jobCount: "2.4M+" },
  { id: "data-science", name: "Data Science & AI", icon: "🧠", color: "#8b5cf6", description: "Extract insights, build intelligent systems", avgSalary: "₹10–30 LPA", jobCount: "850K+" },
  { id: "cybersecurity", name: "Cybersecurity", icon: "🔐", color: "#ec4899", description: "Protect systems from threats", avgSalary: "₹9–28 LPA", jobCount: "750K+" },
  { id: "cloud-devops", name: "Cloud & DevOps", icon: "☁️", color: "#14b8a6", description: "Deploy and scale cloud infrastructure", avgSalary: "₹10–32 LPA", jobCount: "620K+" },
  { id: "product-management", name: "Product Management", icon: "🚀", color: "#f59e0b", description: "Lead product vision and delivery", avgSalary: "₹12–40 LPA", jobCount: "430K+" },
  { id: "ui-ux-design", name: "UI/UX Design", icon: "🎨", color: "#ef4444", description: "Craft beautiful user experiences", avgSalary: "₹6–20 LPA", jobCount: "310K+" },
];

const rolesByDomain = {
  "software-engineering": [
    { id: "frontend-developer", title: "Frontend Developer", level: "Entry–Mid", skills: ["HTML/CSS", "JavaScript", "React", "TypeScript"] },
    { id: "backend-developer", title: "Backend Developer", level: "Entry–Mid", skills: ["Node.js", "Express", "MongoDB", "REST APIs"] },
    { id: "fullstack-developer", title: "Full Stack Developer", level: "Mid", skills: ["React", "Node.js", "MongoDB", "Docker"] },
    { id: "mobile-developer", title: "Mobile Developer", level: "Entry–Mid", skills: ["React Native", "Flutter"] },
  ],
  "data-science": [
    { id: "data-analyst", title: "Data Analyst", level: "Entry", skills: ["Python", "SQL", "Excel", "Tableau"] },
    { id: "ml-engineer", title: "ML Engineer", level: "Mid", skills: ["Python", "TensorFlow", "Scikit-learn"] },
    { id: "data-scientist", title: "Data Scientist", level: "Mid–Senior", skills: ["Python", "Statistics", "Deep Learning"] },
  ],
  "cybersecurity": [
    { id: "security-analyst", title: "Security Analyst", level: "Entry", skills: ["SIEM", "Networking", "Incident Response"] },
    { id: "penetration-tester", title: "Penetration Tester", level: "Mid", skills: ["Kali Linux", "Metasploit"] },
  ],
  "cloud-devops": [
    { id: "devops-engineer", title: "DevOps Engineer", level: "Mid", skills: ["Docker", "Kubernetes", "CI/CD", "Terraform"] },
    { id: "cloud-architect", title: "Cloud Architect", level: "Senior", skills: ["AWS/GCP/Azure", "Architecture"] },
  ],
  "product-management": [
    { id: "associate-pm", title: "Associate PM", level: "Entry", skills: ["User Research", "Agile", "Roadmapping"] },
    { id: "product-manager", title: "Product Manager", level: "Mid", skills: ["Strategy", "Data Analysis"] },
  ],
  "ui-ux-design": [
    { id: "ui-designer", title: "UI Designer", level: "Entry–Mid", skills: ["Figma", "Design Systems"] },
    { id: "ux-designer", title: "UX Designer", level: "Mid", skills: ["User Research", "Wireframing"] },
  ],
};

const generateRoadmap = (domain, roleId) => {
  const roles = rolesByDomain[domain] || [];
  const role = roles.find((r) => r.id === roleId) || roles[0];
  if (!role) return null;

  const weeks = [
    { week: 1, title: "Foundation & Setup", tasks: ["Setup dev environment", "Study industry landscape", "Review job descriptions"], skillsToGain: ["Git", "Terminal"] },
    { week: 2, title: "Core Concepts I", tasks: ["Study fundamentals", "Complete exercises", "Join communities"], skillsToGain: [role.skills[0] || "Core Skill"] },
    { week: 3, title: "Core Concepts II", tasks: ["Deep dive primary skill", "Build mini project", "Document learnings"], skillsToGain: role.skills.slice(0, 2) },
    { week: 4, title: "Hands-on Practice", tasks: ["Build small project", "Code review practices", "Start portfolio"], skillsToGain: role.skills.slice(0, 2) },
    { week: 5, title: "Intermediate Skills", tasks: ["Advanced topics", "Best practices", "Contribute to open source"], skillsToGain: role.skills.slice(1, 3) },
    { week: 6, title: "Project Week", tasks: ["Build portfolio project", "Write blog post", "Peer review"], skillsToGain: role.skills.slice(0, 3) },
    { week: 7, title: "Secondary Skills", tasks: ["Learn secondary tech", "Integrate with primary"], skillsToGain: role.skills.slice(2, 4) },
    { week: 8, title: "Real-world Application", tasks: ["Full-featured project", "Production patterns", "Testing"], skillsToGain: role.skills },
    { week: 9, title: "Interview Prep I", tasks: ["DSA study", "Mock interviews", "System design"], skillsToGain: ["Problem Solving"] },
    { week: 10, title: "Interview Prep II", tasks: ["Behavioral questions", "Resume polish", "LinkedIn optimization"], skillsToGain: ["Communication"] },
    { week: 11, title: "Portfolio & Networking", tasks: ["Finalize portfolio", "Network on LinkedIn", "Apply to 10 companies"], skillsToGain: ["Networking"] },
    { week: 12, title: "Final Sprint", tasks: ["Final polish", "Continue applying", "Follow up"], skillsToGain: role.skills },
  ];

  return { domain, role: role.title, roleId: role.id, level: role.level, totalWeeks: 12, skills: role.skills, milestones: weeks };
};

module.exports = { domains, rolesByDomain, generateRoadmap };
