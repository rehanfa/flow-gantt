import { mkItemFromLegacy } from "../utils/seedFactories.js";
import { LOCAL_DEMO_PROJECT_MEMBERSHIPS } from "./localDemoUsers.js";

/** Demo collaboration memberships (ProjectRole owner/editor/viewer — not Member.role labels). */
export const DEMO_PROJECT_MEMBERSHIPS = [...LOCAL_DEMO_PROJECT_MEMBERSHIPS];
/** @deprecated Use DEMO_PROJECT_MEMBERSHIPS */
export const DEMO_OWNER_MEMBERSHIPS = DEMO_PROJECT_MEMBERSHIPS;

export const SEED_MEMBERS = [
  { id: "m1", name: "Alice Chen", email: "alice@acme.com", role: "Admin", avatar: "AC", color: "#4f6ee8", region: "UAE", leaves: [] },
  { id: "m2", name: "Bob Martin", email: "bob@acme.com", role: "Member", avatar: "BM", color: "#3b82f6", region: "India", leaves: [] },
  { id: "m3", name: "Carol Singh", email: "carol@acme.com", role: "Member", avatar: "CS", color: "#22c55e", region: "Pakistan", leaves: [] },
  { id: "m4", name: "David Park", email: "david@acme.com", role: "Viewer", avatar: "DP", color: "#f97316", region: "None", leaves: [] },
  { id: "m5", name: "Eve Torres", email: "eve@acme.com", role: "Member", avatar: "ET", color: "#ec4899", region: "UAE", leaves: [] },
];

const SEED_TASKS = [
  mkItemFromLegacy("t1", "Planning & Discovery", "Epic", 0, 7, "High", "Done", "m1", "Planning", [], 100, "Kickoff and requirements phase", [
    mkItemFromLegacy("t1s1", "Project Kickoff", "Story", 0, 2, "High", "Done", "m1", "Planning", [], 100, "", [
      mkItemFromLegacy("t1s1a", "Stakeholder intro meeting", "Task", 0, 1, "Normal", "Done", "m1", "", [], 100),
      mkItemFromLegacy("t1s1b", "Set up project workspace", "Subtask", 1, 1, "Normal", "Done", "m2", "", [], 100),
    ]),
    mkItemFromLegacy("t1s2", "Requirements Gathering", "Story", 2, 5, "Urgent", "Done", "m2", "Planning", [], 100, "", [
      mkItemFromLegacy("t1s2a", "Collect functional requirements", "Task", 2, 2, "High", "Done", "m3", "", [], 100),
      mkItemFromLegacy("t1s2b", "Document non-functional requirements", "Subtask", 4, 2, "Normal", "Done", "m2", "", [], 100),
      mkItemFromLegacy("t1s2c", "Stakeholder sign-off", "Milestone", 6, 1, "Urgent", "Done", "m1", "", [], 100),
    ]),
  ]),
  mkItemFromLegacy("t2", "Design", "Epic", 7, 9, "High", "In Progress", "m3", "Design", [], 55, "UI/UX design phase", [
    mkItemFromLegacy("t2s1", "UI/UX Design", "Story", 7, 8, "High", "In Progress", "m3", "Design", [], 55, "", [
      mkItemFromLegacy("t2s1a", "Wireframes — core screens", "Task", 7, 3, "High", "Done", "m3", "", [], 100),
      mkItemFromLegacy("t2s1b", "High-fidelity mockups", "Task", 10, 3, "High", "In Progress", "m3", "", [], 60),
      mkItemFromLegacy("t2s1c", "Prototype & user testing", "Subtask", 13, 2, "Normal", "To Do", "m3", "", [], 0),
    ]),
    mkItemFromLegacy("t2s2", "Design Review", "Milestone", 15, 1, "Normal", "To Do", "m1", "Design", [], 0),
  ]),
  mkItemFromLegacy("t3", "Development", "Epic", 7, 20, "Urgent", "In Progress", "m2", "Development", [], 30, "", [
    mkItemFromLegacy("t3s1", "Backend Architecture", "Story", 7, 6, "Urgent", "In Progress", "m2", "Development", [], 40, "", [
      mkItemFromLegacy("t3s1a", "Define DB schema", "Task", 7, 2, "Urgent", "Done", "m2", "", [], 100),
      mkItemFromLegacy("t3s1b", "Set up microservices", "Task", 9, 2, "High", "In Progress", "m2", "", [], 50),
      mkItemFromLegacy("t3s1c", "Auth service (JWT)", "Subtask", 11, 2, "High", "To Do", "m2", "", [], 0),
    ]),
    mkItemFromLegacy("t3s2", "Frontend Development", "Story", 13, 10, "High", "To Do", "m3", "Development", [], 0, "", [
      mkItemFromLegacy("t3s2a", "Component library setup", "Task", 13, 2, "Normal", "To Do", "m3", "", [], 0),
      mkItemFromLegacy("t3s2b", "Dashboard screens", "Task", 15, 4, "High", "To Do", "m3", "", [], 0),
      mkItemFromLegacy("t3s2c", "Gantt chart UI", "Spike", 19, 4, "High", "To Do", "m3", "", [], 0),
    ]),
    mkItemFromLegacy("t3s3", "Login bug on Safari", "Bug", 20, 2, "Urgent", "To Do", "m4", "Development", [], 0),
  ]),
  mkItemFromLegacy("t4", "QA & Release", "Epic", 25, 15, "Urgent", "To Do", "m4", "QA", [], 0, "", [
    mkItemFromLegacy("t4s1", "Testing", "Story", 25, 8, "Urgent", "To Do", "m4", "QA", [], 0, "", [
      mkItemFromLegacy("t4s1a", "Unit & integration tests", "Task", 25, 4, "High", "To Do", "m4", "", [], 0),
      mkItemFromLegacy("t4s1b", "E2E test suite", "Task", 29, 3, "High", "To Do", "m4", "", [], 0),
    ]),
    mkItemFromLegacy("t4s2", "Beta Release", "Milestone", 33, 1, "Urgent", "To Do", "m1", "QA", [], 0),
    mkItemFromLegacy("t4s3", "UAT", "Story", 34, 5, "High", "To Do", "m5", "QA", [], 0, "", [
      mkItemFromLegacy("t4s3a", "UAT sessions", "Task", 34, 3, "High", "To Do", "m5", "", [], 0),
      mkItemFromLegacy("t4s3b", "Bug triage & fixes", "Bug", 37, 2, "Urgent", "To Do", "m4", "", [], 0),
    ]),
    mkItemFromLegacy("t4s4", "Production Deployment", "Milestone", 39, 1, "Urgent", "To Do", "m2", "QA", [], 0),
  ]),
];

export const SEED_PROJECTS = [
  {
    id: "p1",
    name: "Project Atlas",
    color: "#4f6ee8",
    icon: "🚀",
    description: "Full-stack product build from design to production.",
    members: ["m1", "m2", "m3", "m4", "m5"],
    memberships: [...DEMO_PROJECT_MEMBERSHIPS],
    tasks: SEED_TASKS,
    groups: ["Planning", "Design", "Development", "QA"],
    taskTypes: ["Epic", "Story", "Task", "Subtask", "Bug", "Spike", "Milestone"],
    typeMeta: {
      Epic: { icon: "⚡", color: "#1d4ed8" },
      Story: { icon: "📖", color: "#6d28d9" },
      Task: { icon: "✅", color: "#047857" },
      Subtask: { icon: "◎", color: "#334155" },
      Bug: { icon: "🐛", color: "#b91c1c" },
      Spike: { icon: "⚑", color: "#b45309" },
      Milestone: { icon: "◆", color: "#9d174d" },
    },
    createdAt: new Date().toISOString(),
  },
  {
    id: "p2",
    name: "Mobile App Launch",
    color: "#8b5cf6",
    icon: "📱",
    description: "Build and launch the iOS and Android mobile application.",
    status: "Planning",
    members: ["m1", "m3", "m5"],
    memberships: [...DEMO_PROJECT_MEMBERSHIPS],
    tasks: [
      mkItemFromLegacy("p2t1", "Discovery & Scoping", "Epic", 0, 5, "High", "Done", "m1", "Planning", [], 100, "", [
        mkItemFromLegacy("p2t1a", "Market research", "Task", 0, 2, "High", "Done", "m1", "", [], 100),
        mkItemFromLegacy("p2t1b", "Define MVP scope", "Task", 2, 3, "High", "Done", "m3", "", [], 100),
      ]),
      mkItemFromLegacy("p2t2", "UI Design", "Epic", 5, 8, "High", "In Progress", "m3", "Design", [], 60, "", [
        mkItemFromLegacy("p2t2a", "Onboarding screens", "Task", 5, 3, "High", "Done", "m3", "", [], 100),
        mkItemFromLegacy("p2t2b", "Core app screens", "Task", 8, 4, "High", "In Progress", "m3", "", [], 55),
        mkItemFromLegacy("p2t2c", "Design system tokens", "Subtask", 9, 2, "Normal", "To Do", "m5", "", [], 0),
      ]),
      mkItemFromLegacy("p2t3", "React Native Setup", "Story", 13, 5, "Urgent", "To Do", "m5", "Development", [], 0, "", [
        mkItemFromLegacy("p2t3a", "Expo config & navigation", "Task", 13, 2, "High", "To Do", "m5", "", [], 0),
        mkItemFromLegacy("p2t3b", "Push notifications", "Task", 15, 3, "Normal", "To Do", "m5", "", [], 0),
      ]),
      mkItemFromLegacy("p2t4", "App Store submission", "Milestone", 18, 1, "Urgent", "To Do", "m1", "Release", [], 0),
    ],
    groups: ["Planning", "Design", "Development", "Release"],
    taskTypes: ["Epic", "Story", "Task", "Subtask", "Bug", "Milestone"],
    typeMeta: {
      Epic: { icon: "⚡", color: "#7c3aed" },
      Story: { icon: "📖", color: "#6d28d9" },
      Task: { icon: "✅", color: "#047857" },
      Subtask: { icon: "◎", color: "#334155" },
      Bug: { icon: "🐛", color: "#b91c1c" },
      Milestone: { icon: "◆", color: "#9d174d" },
    },
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: "p3",
    name: "Q2 Marketing Campaign",
    color: "#ec4899",
    icon: "🎯",
    description: "Plan and execute marketing campaigns for Q2 across all channels.",
    status: "Active",
    members: ["m1", "m4", "m5"],
    memberships: [...DEMO_PROJECT_MEMBERSHIPS],
    tasks: [
      mkItemFromLegacy("p3t1", "Campaign Strategy", "Epic", 0, 4, "High", "Done", "m1", "Strategy", [], 100, "", [
        mkItemFromLegacy("p3t1a", "Define target audience", "Task", 0, 2, "High", "Done", "m1", "", [], 100),
        mkItemFromLegacy("p3t1b", "Set KPIs & budget", "Task", 2, 2, "High", "Done", "m4", "", [], 100),
      ]),
      mkItemFromLegacy("p3t2", "Content Creation", "Epic", 4, 8, "High", "In Progress", "m5", "Content", [], 50, "", [
        mkItemFromLegacy("p3t2a", "Blog articles (x4)", "Task", 4, 4, "Normal", "Done", "m5", "", [], 100),
        mkItemFromLegacy("p3t2b", "Social media posts", "Task", 6, 3, "Normal", "In Progress", "m5", "", [], 60),
        mkItemFromLegacy("p3t2c", "Email newsletter", "Task", 8, 2, "High", "To Do", "m4", "", [], 0),
      ]),
      mkItemFromLegacy("p3t3", "Paid Ads", "Story", 10, 6, "High", "To Do", "m4", "Ads", [], 0, "", [
        mkItemFromLegacy("p3t3a", "Google Ads setup", "Task", 10, 3, "High", "To Do", "m4", "", [], 0),
        mkItemFromLegacy("p3t3b", "Meta Ads creative", "Task", 13, 3, "Normal", "To Do", "m5", "", [], 0),
      ]),
      mkItemFromLegacy("p3t4", "Campaign go-live", "Milestone", 16, 1, "Urgent", "To Do", "m1", "Launch", [], 0),
    ],
    groups: ["Strategy", "Content", "Ads", "Launch"],
    taskTypes: ["Epic", "Story", "Task", "Milestone"],
    typeMeta: {
      Epic: { icon: "⚡", color: "#db2777" },
      Story: { icon: "📖", color: "#9d174d" },
      Task: { icon: "✅", color: "#047857" },
      Milestone: { icon: "◆", color: "#831843" },
    },
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: "p4",
    name: "Data Platform Migration",
    color: "#14b8a6",
    icon: "🛠️",
    description: "Migrate legacy data warehouse to a modern cloud-based data platform.",
    status: "Active",
    members: ["m2", "m4", "m1"],
    memberships: [...DEMO_PROJECT_MEMBERSHIPS],
    tasks: [
      mkItemFromLegacy("p4t1", "Audit & Assessment", "Epic", 0, 6, "Urgent", "Done", "m2", "Audit", [], 100, "", [
        mkItemFromLegacy("p4t1a", "Inventory existing pipelines", "Task", 0, 3, "High", "Done", "m2", "", [], 100),
        mkItemFromLegacy("p4t1b", "Identify data quality issues", "Task", 3, 3, "Urgent", "Done", "m4", "", [], 100),
      ]),
      mkItemFromLegacy("p4t2", "Infrastructure Setup", "Epic", 6, 7, "Urgent", "In Progress", "m2", "Infra", [], 45, "", [
        mkItemFromLegacy("p4t2a", "Provision cloud environment", "Task", 6, 2, "Urgent", "Done", "m2", "", [], 100),
        mkItemFromLegacy("p4t2b", "Configure dbt & Airflow", "Task", 8, 3, "High", "In Progress", "m2", "", [], 40),
        mkItemFromLegacy("p4t2c", "Set up monitoring alerts", "Subtask", 10, 2, "Normal", "To Do", "m4", "", [], 0),
      ]),
      mkItemFromLegacy("p4t3", "Data migration bug — nulls", "Bug", 11, 2, "Urgent", "To Do", "m4", "Infra", [], 0),
      mkItemFromLegacy("p4t4", "Cutover & validation", "Milestone", 13, 1, "Urgent", "To Do", "m1", "Migration", [], 0),
    ],
    groups: ["Audit", "Infra", "Migration"],
    taskTypes: ["Epic", "Task", "Subtask", "Bug", "Milestone"],
    typeMeta: {
      Epic: { icon: "⚡", color: "#0f766e" },
      Task: { icon: "✅", color: "#047857" },
      Subtask: { icon: "◎", color: "#334155" },
      Bug: { icon: "🐛", color: "#b91c1c" },
      Milestone: { icon: "◆", color: "#134e4a" },
    },
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "p5",
    name: "Customer Portal Redesign",
    color: "#f97316",
    icon: "🌐",
    description: "Redesign the customer self-service portal for improved UX and performance.",
    status: "Planning",
    members: ["m3", "m5", "m1"],
    memberships: [...DEMO_PROJECT_MEMBERSHIPS],
    tasks: [
      mkItemFromLegacy("p5t1", "Research & Interviews", "Epic", 0, 5, "High", "Done", "m3", "Research", [], 100, "", [
        mkItemFromLegacy("p5t1a", "User interviews (x8)", "Task", 0, 3, "High", "Done", "m3", "", [], 100),
        mkItemFromLegacy("p5t1b", "Competitive analysis", "Task", 3, 2, "Normal", "Done", "m5", "", [], 100),
      ]),
      mkItemFromLegacy("p5t2", "Wireframes & Prototype", "Epic", 5, 7, "High", "In Progress", "m3", "Design", [], 35, "", [
        mkItemFromLegacy("p5t2a", "Low-fi wireframes", "Task", 5, 3, "High", "Done", "m3", "", [], 100),
        mkItemFromLegacy("p5t2b", "Hi-fi prototype", "Task", 8, 4, "High", "In Progress", "m3", "", [], 20),
      ]),
      mkItemFromLegacy("p5t3", "Frontend Implementation", "Epic", 12, 10, "High", "To Do", "m5", "Dev", [], 0, "", [
        mkItemFromLegacy("p5t3a", "Component library", "Task", 12, 4, "High", "To Do", "m5", "", [], 0),
        mkItemFromLegacy("p5t3b", "API integration", "Task", 16, 4, "Urgent", "To Do", "m5", "", [], 0),
        mkItemFromLegacy("p5t3c", "Accessibility audit", "Subtask", 18, 2, "Normal", "To Do", "m3", "", [], 0),
      ]),
    ],
    groups: ["Research", "Design", "Dev"],
    taskTypes: ["Epic", "Task", "Subtask", "Milestone"],
    typeMeta: {
      Epic: { icon: "⚡", color: "#c2410c" },
      Task: { icon: "✅", color: "#047857" },
      Subtask: { icon: "◎", color: "#334155" },
      Milestone: { icon: "◆", color: "#7c2d12" },
    },
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];
