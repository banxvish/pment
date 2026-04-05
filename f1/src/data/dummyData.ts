export const studentData = {
  name: "Ravi Kumar",
  rollNo: "21CS045",
  dept: "CSE",
  batch: "2025",
  scores: {
    aptitude: 68,
    dsa: 52,
    interview: 74,
    resume: 61,
    communication: 70,
    domain: 55,
  },
  readinessScore: 63,
  placementProbability: 78,
  weeklyTrend: [45, 50, 52, 58, 61, 60, 63, 63],
  gaps: [
    { title: "Dynamic Programming", severity: "Critical" as const, explanation: "Only 3 of 15 DP problems attempted" },
    { title: "System Design Basics", severity: "Moderate" as const, explanation: "No system design mock attempted yet" },
    { title: "Resume ATS Keywords", severity: "Minor" as const, explanation: "Resume scores 61%, missing key tech terms" },
  ],
  recommendations: [
    { priority: 1, action: "Solve 5 DP problems on LeetCode", category: "Coding", time: "~2 hrs" },
    { priority: 2, action: "Attempt one mock interview", category: "Interview", time: "~1 hr" },
    { priority: 3, action: "Add 3 missing tech keywords to resume", category: "Resume", time: "~30 mins" },
    { priority: 4, action: "Record and review a 2-min self-intro", category: "Communication", time: "~45 mins" },
    { priority: 5, action: "Study binary trees — weak area detected", category: "Coding", time: "~1.5 hrs" },
  ],
};

export const batchData = {
  total: 120,
  ready: 34,
  developing: 61,
  atRisk: 25,
  avgScore: 63,
  weakAreas: [
    { skill: "Dynamic Programming", percentage: 71 },
    { skill: "System Design", percentage: 68 },
    { skill: "Communication", percentage: 54 },
    { skill: "Resume Quality", percentage: 49 },
    { skill: "SQL/Databases", percentage: 43 },
  ],
};

export const batchStudents = [
  { id: 1, name: "Ravi Kumar", dept: "CSE", aptitude: 68, dsa: 52, interview: 74, resume: 61, aiScore: 63, status: "Developing" as const },
  { id: 2, name: "Priya Sharma", dept: "IT", aptitude: 82, dsa: 79, interview: 88, resume: 75, aiScore: 81, status: "Ready" as const },
  { id: 3, name: "Amit Patel", dept: "ECE", aptitude: 45, dsa: 30, interview: 38, resume: 42, aiScore: 39, status: "At Risk" as const },
  { id: 4, name: "Sneha Reddy", dept: "CSE", aptitude: 75, dsa: 80, interview: 72, resume: 68, aiScore: 74, status: "Developing" as const },
  { id: 5, name: "Vikram Singh", dept: "ME", aptitude: 35, dsa: 22, interview: 40, resume: 30, aiScore: 32, status: "At Risk" as const },
  { id: 6, name: "Ananya Gupta", dept: "CSE", aptitude: 90, dsa: 85, interview: 92, resume: 88, aiScore: 89, status: "Ready" as const },
  { id: 7, name: "Rohit Jain", dept: "IT", aptitude: 60, dsa: 55, interview: 65, resume: 58, aiScore: 60, status: "Developing" as const },
  { id: 8, name: "Kavya Nair", dept: "ECE", aptitude: 72, dsa: 68, interview: 78, resume: 70, aiScore: 72, status: "Developing" as const },
  { id: 9, name: "Arjun Menon", dept: "CSE", aptitude: 88, dsa: 91, interview: 85, resume: 80, aiScore: 86, status: "Ready" as const },
  { id: 10, name: "Deepa Iyer", dept: "IT", aptitude: 38, dsa: 28, interview: 35, resume: 32, aiScore: 33, status: "At Risk" as const },
];

export const announcements = [
  { id: 1, type: "company" as const, title: "Amazon Visiting April 20", body: "Amazon is visiting on April 20. Register before April 15.", timestamp: "2 hours ago" },
  { id: 2, type: "ai" as const, title: "DSA Score Alert", body: "Your DSA score dropped 8pts this week. Time to practice!", timestamp: "5 hours ago" },
  { id: 3, type: "company" as const, title: "Infosys Off-Campus Drive", body: "Infosys off-campus drive open for 2025 batch.", timestamp: "1 day ago" },
  { id: 4, type: "ai" as const, title: "Mock Interview Reminder", body: "You haven't attempted a mock interview in 14 days.", timestamp: "2 days ago" },
];

export const recentActivities = [
  { id: 1, action: "Completed aptitude test", student: "Priya Sharma", time: "2 hours ago", type: "test" },
  { id: 2, action: "Uploaded new resume", student: "Amit Patel", time: "3 hours ago", type: "resume" },
  { id: 3, action: "Mock interview completed", student: "Ananya Gupta", time: "4 hours ago", type: "interview" },
  { id: 4, action: "Completed DSA challenge", student: "Rohit Jain", time: "5 hours ago", type: "test" },
  { id: 5, action: "Resume reviewed by AI", student: "Kavya Nair", time: "6 hours ago", type: "resume" },
  { id: 6, action: "Aptitude test scored 85%", student: "Arjun Menon", time: "7 hours ago", type: "test" },
  { id: 7, action: "Mock interview completed", student: "Ravi Kumar", time: "8 hours ago", type: "interview" },
  { id: 8, action: "Completed coding challenge", student: "Sneha Reddy", time: "10 hours ago", type: "test" },
  { id: 9, action: "Uploaded updated resume", student: "Deepa Iyer", time: "12 hours ago", type: "resume" },
  { id: 10, action: "Communication test done", student: "Vikram Singh", time: "1 day ago", type: "test" },
];
