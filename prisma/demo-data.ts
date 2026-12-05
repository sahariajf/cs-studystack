/**
 * Demo data for presentations: extra student accounts and real YouTube playlists shared over the
 * last 8 weeks, with a realistic mix of approved, pending, rejected, flagged and archived links.
 * It fills the admin charts and the leaderboard.
 *
 *   npx tsx prisma/demo-data.ts
 *
 * Safe to run again: existing accounts and links are skipped. Demo accounts use @example.com
 * addresses and the password from SEED_STUDENT_PASSWORD in .env (no password is written in code).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import type { Difficulty, ReportReason, ResourceStatus } from "../src/generated/prisma/enums";
import { normalizeUrl } from "../src/lib/url";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL! }),
});

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const NOW = Date.now();
const ago = (days: number, hours = 0) => new Date(NOW - days * DAY + hours * HOUR);

// ------------------------------------------------------------------ accounts
const STUDENTS = [
  { name: "Tanvir Hasan", email: "tanvir.hasan@example.com", joined: 56 },
  { name: "Farzana Akter", email: "farzana.akter@example.com", joined: 55 },
  { name: "Sabbir Rahman", email: "sabbir.rahman@example.com", joined: 51 },
  { name: "Nusrat Jahan", email: "nusrat.jahan@example.com", joined: 47 },
  { name: "Imran Hossain", email: "imran.hossain@example.com", joined: 46 },
  { name: "Sadia Islam", email: "sadia.islam@example.com", joined: 44 },
  { name: "Tasnim Ferdous", email: "tasnim.ferdous@example.com", joined: 40 },
  { name: "Rakibul Hasan", email: "rakibul.hasan@example.com", joined: 26 },
  { name: "Mehedi Hasan", email: "mehedi.hasan@example.com", joined: 13 },
  { name: "Anika Chowdhury", email: "anika.chowdhury@example.com", joined: 6 },
] as const;
type Who = (typeof STUDENTS)[number]["name"];

// ------------------------------------------------------------------ resources
interface Item {
  title: string;
  list: string; // YouTube playlist id
  by: string; // channel
  videos: number;
  about: string;
  category: string; // slug
  topic?: string; // approved topic name inside the category
  level: Difficulty;
  who: Who;
  daysAgo: number;
  status: ResourceStatus;
  reason?: string; // rejection reason
  reports?: { reason: ReportReason; custom?: string }[];
  bangla?: boolean;
}

const OUTDATED = [{ reason: "OUTDATED" }, { reason: "OUTDATED" }, { reason: "OUTDATED" }] as const;

const ITEMS: Item[] = [
  // Theory of computation
  { title: "Theory of Computation Bangla Tutorials", list: "PLgH5QX0i9K3qw5pu16QgnKNj91Rnjoyd0", by: "Anisul Islam", videos: 78, about: "finite automata, regular expressions, grammars and Turing machines", category: "theory-of-computation", level: "BEGINNER", who: "Tanvir Hasan", daysAgo: 54, status: "APPROVED", bangla: true },
  { title: "MIT 18.404J Theory of Computation, Fall 2020", list: "PLUl4u3cNGP60_JNv2MmK3wkOt9syvfQWY", by: "MIT OpenCourseWare", videos: 25, about: "automata, computability and complexity, taught by Michael Sipser", category: "theory-of-computation", level: "ADVANCED", who: "Sabbir Rahman", daysAgo: 41, status: "APPROVED" },
  { title: "Theory of Computation & Automata Theory", list: "PLBlnK6fEyqRgp46KUv4ZY69yXmpwKOIev", by: "Neso Academy", videos: 114, about: "DFA, NFA, pushdown automata and Turing machines with many solved examples", category: "theory-of-computation", level: "INTERMEDIATE", who: "Farzana Akter", daysAgo: 27, status: "APPROVED" },
  // Numerical analysis
  { title: "Numerical Methods Bangla Tutorials", list: "PLgH5QX0i9K3oKFrSOo4Kwns1-vTZmKQ7z", by: "Anisul Islam", videos: 8, about: "root finding, interpolation and numerical integration", category: "numerical-analysis", level: "BEGINNER", who: "Nusrat Jahan", daysAgo: 46, status: "APPROVED", bangla: true },
  { title: "Numerical Methods for Engineers", list: "PLkZjai-2Jcxn35XnijUtqqEg0Wi5Sn8ab", by: "Jeffrey Chasnov", videos: 75, about: "numerical methods with short lectures and coding examples", category: "numerical-analysis", level: "INTERMEDIATE", who: "Tanvir Hasan", daysAgo: 20, status: "APPROVED" },
  // DSP
  { title: "EEE343 Digital Signal Processing (Afrida Malik)", list: "PLSJ6UO1ekcWokgUdp3k_Q5PoE3jcbT-qC", by: "EEE School", videos: 17, about: "signals, systems, convolution and the z-transform", category: "digital-signal-processing", level: "INTERMEDIATE", who: "Imran Hossain", daysAgo: 38, status: "APPROVED" },
  { title: "Digital Signal Processing (DSP)", list: "PLgwJf8NK-2e48gQ7yi8K7d4L0gvA4XYKp", by: "Engineering Funda", videos: 68, about: "DFT, FFT and digital filter design", category: "digital-signal-processing", level: "INTERMEDIATE", who: "Sabbir Rahman", daysAgo: 12, status: "APPROVED" },
  // Calculus
  { title: "Calculus 1 (Full Length Videos)", list: "PLF797E961509B4EB5", by: "Professor Leonard", videos: 32, about: "limits, derivatives and integrals explained step by step", category: "calculus", level: "BEGINNER", who: "Farzana Akter", daysAgo: 52, status: "APPROVED" },
  { title: "MIT 18.01 Single Variable Calculus, Fall 2006", list: "PL590CCC2BC5AF3BC1", by: "MIT OpenCourseWare", videos: 35, about: "single variable calculus lectures from MIT", category: "calculus", level: "INTERMEDIATE", who: "Sadia Islam", daysAgo: 31, status: "APPROVED" },
  // Digital logic design
  { title: "CSE260 Digital Logic Design (Tutorials in Bangla)", list: "PLlJ8r2YJs8ERLBfsLHsqtfdOyzN0ZVz6Q", by: "Programming For Everyone", videos: 65, about: "number systems, Boolean algebra, combinational and sequential circuits", category: "digital-logic-design", level: "BEGINNER", who: "Tanvir Hasan", daysAgo: 44, status: "APPROVED", bangla: true },
  { title: "Digital Logic (Complete Playlist)", list: "PLxCzCOWd7aiGmXg4NoX6R31AsC5LeCPHe", by: "Gate Smashers", videos: 60, about: "K-maps, multiplexers, flip-flops and counters", category: "digital-logic-design", level: "INTERMEDIATE", who: "Rakibul Hasan", daysAgo: 15, status: "APPROVED" },
  // Competitive programming
  { title: "Zero to Competitive Programmer Bootcamp", list: "PLoa_roVVsxA2Oi_de8yV9IJhEFZmmTsT_", by: "CPS Academy", videos: 22, about: "a first path into contests: complexity, STL and common patterns", category: "cp", level: "BEGINNER", who: "Sabbir Rahman", daysAgo: 49, status: "APPROVED" },
  { title: "Competitive Programming / DSA Course", list: "PLauivoElc3ggagradg8MfOZreCMmXMmJ-", by: "Luv", videos: 112, about: "number theory, graphs, dynamic programming and contest practice", category: "cp", level: "INTERMEDIATE", who: "Mehedi Hasan", daysAgo: 10, status: "APPROVED" },
  { title: "C++ for Competitive Programming", list: "PLauivoElc3gh48CgP4cQPrC1wrpAqY9cf", by: "Luv", videos: 7, about: "C++ basics for contests", category: "cp", level: "BEGINNER", who: "Mehedi Hasan", daysAgo: 11, status: "REJECTED", reason: "Only 7 short videos. The full course from the same teacher is already in the library." },
  // Data communication
  { title: "Data Communication Bangla Tutorial (Forouzan)", list: "PLncy2sD7w4YpbMkd6cF0kVH8SUM-VrpeQ", by: "Lecturelia", videos: 71, about: "the Forouzan textbook chapter by chapter", category: "data-communication", level: "BEGINNER", who: "Nusrat Jahan", daysAgo: 35, status: "APPROVED", bangla: true },
  { title: "Data Communications", list: "PLrjkTql3jnm9xaVXzOGH5Z_xvvBguUSat", by: "Education 4u", videos: 37, about: "transmission media, multiplexing and error detection", category: "data-communication", level: "BEGINNER", who: "Tasnim Ferdous", daysAgo: 8, status: "APPROVED" },
  // Compiler design
  { title: "Compiler Design Bangla Tutorials", list: "PLgH5QX0i9K3oWTwTgILA7v9oysoDgkJDg", by: "Anisul Islam", videos: 25, about: "lexical analysis, parsing and code generation", category: "compiler-design", level: "INTERMEDIATE", who: "Farzana Akter", daysAgo: 40, status: "APPROVED", bangla: true },
  { title: "Compiler Design", list: "PLBlnK6fEyqRjT3oJxFXRgjPNzeS-LFY-q", by: "Neso Academy", videos: 42, about: "phases of a compiler, grammars and parsers", category: "compiler-design", level: "INTERMEDIATE", who: "Imran Hossain", daysAgo: 22, status: "APPROVED" },
  { title: "Compiler Design (Complete Playlist)", list: "PLxCzCOWd7aiEKtKSIHYusizkESC42diyc", by: "Gate Smashers", videos: 39, about: "LL and LR parsing with exam-style problems", category: "compiler-design", level: "ADVANCED", who: "Anika Chowdhury", daysAgo: 3, status: "PENDING" },
  // DSA
  { title: "Complete C++ DSA Course", list: "PLfqMhTWNBTe137I_EPQd34TsgV6IO55pt", by: "Apna College", videos: 144, about: "arrays to graphs in C++ with interview problems", category: "data-structures-and-algorithms", level: "INTERMEDIATE", who: "Tanvir Hasan", daysAgo: 33, status: "APPROVED" },
  { title: "Data Structures", list: "PLBlnK6fEyqRj9lld8sWIUNwlKfdUoPd1Y", by: "Neso Academy", videos: 144, about: "linked lists, stacks, queues and trees in C", category: "data-structures-and-algorithms", topic: "Arrays & Linked Lists", level: "BEGINNER", who: "Nusrat Jahan", daysAgo: 18, status: "APPROVED" },
  { title: "Data Structures and Algorithms", list: "PLdo5W4Nhv31bbKJzrsKfMpo_grxuLl8LU", by: "Jenny's Lectures CS IT", videos: 122, about: "data structures and algorithm analysis for university exams", category: "data-structures-and-algorithms", level: "INTERMEDIATE", who: "Sadia Islam", daysAgo: 5, status: "APPROVED" },
  // Operating systems
  { title: "Operating System", list: "PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O", by: "Neso Academy", videos: 77, about: "processes, threads, scheduling and synchronisation", category: "operating-systems", level: "INTERMEDIATE", who: "Farzana Akter", daysAgo: 36, status: "APPROVED" },
  { title: "Operating System (Complete Playlist)", list: "PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p", by: "Gate Smashers", videos: 92, about: "CPU scheduling, deadlocks and memory management", category: "operating-systems", topic: "CPU Scheduling", level: "INTERMEDIATE", who: "Sabbir Rahman", daysAgo: 24, status: "APPROVED" },
  { title: "Operating System Full Course in Bangla", list: "PL66eeXZhO4z6069rHpvH3j7sKsi42-lac", by: "Loop & Logic", videos: 20, about: "a short OS course for exam revision", category: "operating-systems", level: "BEGINNER", who: "Tasnim Ferdous", daysAgo: 2, status: "PENDING", bangla: true },
  // Networks
  { title: "Computer Networks", list: "PLBlnK6fEyqRgMCUAG0XRw78UA8qnv6jEx", by: "Neso Academy", videos: 135, about: "the OSI and TCP/IP models layer by layer", category: "computer-networks", topic: "TCP/IP", level: "INTERMEDIATE", who: "Imran Hossain", daysAgo: 29, status: "APPROVED" },
  { title: "Computer Networks and Internet Protocol", list: "PLbRMhDVUMngf-peFloB7kyiA40EptH1up", by: "NPTEL IIT Kharagpur", videos: 61, about: "routing, transport protocols and network programming", category: "computer-networks", topic: "Routing", level: "ADVANCED", who: "Tanvir Hasan", daysAgo: 13, status: "APPROVED" },
  // Databases
  { title: "Database Management Systems", list: "PLBlnK6fEyqRi_CUQ-FXxgzKQ1dwr_ZJWZ", by: "Neso Academy", videos: 57, about: "ER models, relational algebra and normalisation", category: "database", topic: "Normalization", level: "INTERMEDIATE", who: "Nusrat Jahan", daysAgo: 26, status: "APPROVED" },
  { title: "Database Management Systems (DBMS)", list: "PLBlnK6fEyqRiyryTrbKHX1Sh9luYI0dhX", by: "Neso Academy", videos: 91, about: "DBMS concepts", category: "database", level: "INTERMEDIATE", who: "Rakibul Hasan", daysAgo: 25, status: "REJECTED", reason: "A similar Neso Academy DBMS playlist is already in the library." },
  { title: "MySQL Database Bangla Tutorials", list: "PLgH5QX0i9K3qLcx9DvVDWmNJ7riPvxzCD", by: "Anisul Islam", videos: 47, about: "SQL queries, joins and database design with MySQL", category: "database", topic: "SQL", level: "BEGINNER", who: "Farzana Akter", daysAgo: 19, status: "APPROVED", bangla: true },
  // Machine learning
  { title: "Complete Machine Learning Playlist", list: "PLZoTAELRMXVPBTrWtJkn3wWQxZkmTXGwe", by: "Krish Naik", videos: 153, about: "regression, classification, clustering and model evaluation", category: "machine-learning", topic: "Linear Regression", level: "INTERMEDIATE", who: "Sabbir Rahman", daysAgo: 30, status: "APPROVED" },
  { title: "Machine Learning", list: "PLxCzCOWd7aiEXg5BV10k9THtjnS48yI-T", by: "Gate Smashers", videos: 55, about: "the main machine learning ideas in short lectures", category: "machine-learning", level: "BEGINNER", who: "Imran Hossain", daysAgo: 6, status: "APPROVED" },
  { title: "Complete Machine Learning Bangla Course", list: "PLKdU0fuY4OFfWY36nDJDlI26jXwInSm8f", by: "STUDY MART", videos: 68, about: "machine learning from the basics with Python", category: "machine-learning", level: "BEGINNER", who: "Anika Chowdhury", daysAgo: 1, status: "PENDING", bangla: true },
  // Deep learning
  { title: "MIT 6.S191: Introduction to Deep Learning", list: "PLtBw6njQRU-rwp5__7C0oIVt26ZgjG9NI", by: "Alexander Amini", videos: 90, about: "neural networks, CNNs, RNNs and generative models", category: "deep-learning", level: "ADVANCED", who: "Sabbir Rahman", daysAgo: 32, status: "APPROVED" },
  { title: "100 Days of Deep Learning", list: "PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn", by: "CampusX", videos: 84, about: "deep learning one topic a day with Keras", category: "deep-learning", level: "INTERMEDIATE", who: "Tanvir Hasan", daysAgo: 4, status: "APPROVED" },
  { title: "Complete Deep Learning Course", list: "PLaldQ9PzZd9qRfmaHF1SB7E_vDHuYs--f", by: "Sheryians AI School", videos: 4, about: "deep learning basics", category: "deep-learning", level: "BEGINNER", who: "Mehedi Hasan", daysAgo: 5, status: "REJECTED", reason: "Only 4 videos so far, so it is not a full course yet." },
  // Software engineering
  { title: "Software Engineering", list: "PLxCzCOWd7aiEed7SKZBnC6ypFDWYLRvB2", by: "Gate Smashers", videos: 62, about: "SDLC models, requirements, testing and maintenance", category: "software-engineering", topic: "Testing", level: "BEGINNER", who: "Farzana Akter", daysAgo: 16, status: "APPROVED" },
  { title: "Software Engineering Bangla Tutorial", list: "PLncy2sD7w4YqcWltmTBXgCiyLB9llT703", by: "Lecturelia", videos: 26, about: "software process models and project management", category: "software-engineering", level: "BEGINNER", who: "Sadia Islam", daysAgo: 4, status: "PENDING", bangla: true },
  { title: "Git & GitHub Bangla (Beginner to Advanced)", list: "PLgH5QX0i9K3qAW8DT6I0XOxC23qnA4FL-", by: "Anisul Islam", videos: 31, about: "commits, branches, pull requests and teamwork on GitHub", category: "software-engineering", topic: "Git & GitHub", level: "BEGINNER", who: "Imran Hossain", daysAgo: 45, status: "APPROVED", bangla: true },
  { title: "Git/GitHub Tutorial", list: "PLeo1K3hjS3usJuxZZUBdjAcilgfQHkRzW", by: "codebasics", videos: 10, about: "Git basics", category: "software-engineering", topic: "Git & GitHub", level: "BEGINNER", who: "Sadia Islam", daysAgo: 43, status: "ARCHIVED" },
  // Security
  { title: "Cryptography & Network Security", list: "PLBlnK6fEyqRgJU3EsOYDTW7m6SUmW6kII", by: "Neso Academy", videos: 83, about: "classical ciphers, AES, RSA and network security protocols", category: "computer-security", topic: "Cryptography", level: "INTERMEDIATE", who: "Tanvir Hasan", daysAgo: 23, status: "APPROVED" },
  { title: "Network Security & Cryptography", list: "PLxCzCOWd7aiFjkQbGj_yHeTEVPn422_z5", by: "Gate Smashers", videos: 8, about: "cryptography basics", category: "computer-security", level: "BEGINNER", who: "Rakibul Hasan", daysAgo: 21, status: "REJECTED", reason: "Only 8 videos. A full course on this topic is already approved." },
  // Mathematics
  { title: "Discrete Mathematics", list: "PLBlnK6fEyqRhqJPDXcvYlLfXPh37L89g3", by: "Neso Academy", videos: 148, about: "logic, sets, relations, functions and graph theory", category: "mathematics-for-cs", topic: "Discrete Mathematics", level: "BEGINNER", who: "Nusrat Jahan", daysAgo: 42, status: "APPROVED" },
  { title: "Discrete Mathematics Bangla Tutorials", list: "PLgH5QX0i9K3rYy9DVhk28m8enSo8xxiZ3", by: "Anisul Islam", videos: 36, about: "propositional logic, sets and counting", category: "mathematics-for-cs", topic: "Discrete Mathematics", level: "BEGINNER", who: "Tasnim Ferdous", daysAgo: 28, status: "APPROVED", bangla: true },
  { title: "MIT 18.06 Linear Algebra, Spring 2005", list: "PLE7DDD91010BC51F8", by: "MIT OpenCourseWare", videos: 36, about: "Gilbert Strang’s classic linear algebra lectures", category: "mathematics-for-cs", topic: "Linear Algebra", level: "INTERMEDIATE", who: "Sabbir Rahman", daysAgo: 9, status: "APPROVED" },
  { title: "Linear Algebra (Full Course)", list: "PLHXZ9OQGMqxfUl0tcqPNTJsb7R6BqSLo6", by: "Dr. Trefor Bazett", videos: 84, about: "vectors, matrices, eigenvalues and linear transformations", category: "mathematics-for-cs", topic: "Linear Algebra", level: "INTERMEDIATE", who: "Anika Chowdhury", daysAgo: 2, status: "PENDING" },
  // Programming fundamentals
  { title: "Java OOP Bangla Tutorials", list: "PLvr0Ht-XkB_3QPWYBje6NqEs3QLj_0vpf", by: "Learn With Tawhid", videos: 40, about: "classes, inheritance, polymorphism and interfaces in Java", category: "programming-fundamentals", topic: "Object-Oriented Programming", level: "BEGINNER", who: "Tanvir Hasan", daysAgo: 7, status: "APPROVED", bangla: true },
  { title: "Object Oriented Programming (OOP) in Java", list: "PL9gnSGHSqcno1G3XjUbwzXHL8_EttOuKk", by: "Kunal Kushwaha", videos: 7, about: "OOP ideas in Java explained in depth", category: "programming-fundamentals", topic: "Object-Oriented Programming", level: "INTERMEDIATE", who: "Imran Hossain", daysAgo: 14, status: "APPROVED" },
  { title: "Python Bangla Tutorial 2023", list: "PLNMnAEqLBwmpR8JDBOEl0jrzmH1vPnO7v", by: "Hablu Programmer", videos: 91, about: "Python from the very basics", category: "programming-fundamentals", topic: "Python Basics", level: "BEGINNER", who: "Imran Hossain", daysAgo: 37, status: "FLAGGED", bangla: true, reports: [...OUTDATED] },
  // Web development
  { title: "React.js Full Course in Bangla", list: "PLgH5QX0i9K3rGtitufynBKMy5gAFpa1y8", by: "Anisul Islam", videos: 112, about: "components, hooks, routing and state management", category: "web-development", topic: "React & Next.js", level: "BEGINNER", who: "Nusrat Jahan", daysAgo: 3, status: "APPROVED", bangla: true },
  { title: "React JS Tutorial Bangla Series for Beginners", list: "PLHiZ4m8vCp9M6HVQv7a36cp8LKzyHIePr", by: "Learn with Sumit - LWS", videos: 56, about: "thinking in React with small projects", category: "web-development", topic: "React & Next.js", level: "INTERMEDIATE", who: "Sadia Islam", daysAgo: 34, status: "APPROVED", bangla: true },
  { title: "React JS Full Free Course", list: "PLjVLYmrlmjGfsnKBvTJXO5MRsedAsifpp", by: "WsCube Tech", videos: 31, about: "React basics with examples", category: "web-development", topic: "React & Next.js", level: "BEGINNER", who: "Rakibul Hasan", daysAgo: 17, status: "FLAGGED", reports: [{ reason: "OUTDATED" }, { reason: "OUTDATED" }, { reason: "OTHER", custom: "Several videos are unavailable." }] },
  // Microprocessor
  { title: "Assembly Language Programming (Bangla Tutorial)", list: "PLi8cF3OI--92a-_fyr3UKXD4DmBeFDHRv", by: "Abdulla Al Noman", videos: 30, about: "8086 assembly with EMU8086", category: "microprocessor", topic: "8086", level: "BEGINNER", who: "Farzana Akter", daysAgo: 11, status: "APPROVED", bangla: true },
  { title: "Microprocessor 8085 & 8086", list: "PLgrAmbRAezugkBFfArkBIy2HzQ7YOlZr_", by: "Farhan Hossan", videos: 38, about: "architecture, addressing modes and instruction sets", category: "microprocessor", topic: "8086", level: "INTERMEDIATE", who: "Tasnim Ferdous", daysAgo: 39, status: "APPROVED", bangla: true },
];

// ------------------------------------------------------------------ helpers
/** A steady, repeatable "random" number of hours for the admin's review delay. */
const reviewDelayHours = (i: number) => 5 + ((i * 7) % 30);

async function main() {
  const password = process.env.SEED_STUDENT_PASSWORD;
  if (!password) throw new Error("Set SEED_STUDENT_PASSWORD in .env first.");
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } });
  if (!admin) throw new Error("No admin account found. Run the seed first.");

  const badges = Object.fromEntries((await prisma.badge.findMany()).map((b) => [b.code, b.id]));
  const passwordHash = await hash(password);

  console.log("Demo students…");
  const users = new Map<Who, string>();
  for (const s of STUDENTS) {
    const u = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: { name: s.name, email: s.email, passwordHash, createdAt: ago(s.joined, -3) },
    });
    users.set(s.name, u.id);
  }

  const existing = await prisma.resource.findMany({ select: { url: true } });
  const categories = await prisma.category.findMany({ include: { topics: { where: { isApproved: true } } } });

  console.log("Demo resources…");
  let added = 0;
  for (const [i, it] of ITEMS.entries()) {
    const url = normalizeUrl(`https://www.youtube.com/playlist?list=${it.list}`)!;
    if (existing.some((e) => e.url.includes(`list=${it.list}`))) continue;

    const category = categories.find((c) => c.slug === it.category);
    if (!category) throw new Error(`Unknown category ${it.category}`);
    const topicId = it.topic ? (category.topics.find((t) => t.name === it.topic)?.id ?? null) : null;
    const submitterId = users.get(it.who)!;
    const createdAt = ago(it.daysAgo, (i % 9) + 2);
    const reviewedAt = it.status === "PENDING" ? null : new Date(createdAt.getTime() + reviewDelayHours(i) * HOUR);
    const wasApproved = it.status === "APPROVED" || it.status === "FLAGGED" || it.status === "ARCHIVED";

    await prisma.$transaction(async (tx) => {
      const resource = await tx.resource.create({
        data: {
          title: it.title,
          url,
          summary: `A ${it.videos}-video playlist by ${it.by}${it.bangla ? " in Bangla" : ""} on ${it.about}.`,
          difficulty: it.level,
          format: "VIDEO",
          categoryId: category.id,
          topicId,
          submitterId,
          status: it.status,
          rejectionReason: it.reason ?? null,
          reviewedById: reviewedAt ? admin.id : null,
          reviewedAt,
          reportCount: it.reports?.length ?? 0,
          createdAt,
        },
      });

      if (reviewedAt) {
        await tx.notification.create({
          data: {
            recipientId: submitterId,
            type: wasApproved ? "APPROVAL" : "REJECTION",
            message: wasApproved ? `Your link “${it.title}” is now live.` : `Your link “${it.title}” was not approved.`,
            link: `/resources/${resource.id}`,
            isRead: it.daysAgo > 3,
            createdAt: reviewedAt,
          },
        });
      }

      if (wasApproved && reviewedAt) {
        await tx.pointsLedger.create({
          data: { userId: submitterId, action: "SUBMISSION_APPROVED", points: 10, refId: resource.id, createdAt: reviewedAt },
        });
        const { approvedSubmissionsCount: n, role } = await tx.user.update({
          where: { id: submitterId },
          data: { approvedSubmissionsCount: { increment: 1 } },
          select: { approvedSubmissionsCount: true, role: true },
        });
        if (n === 1 && badges.FIRST_SUBMISSION) {
          await tx.userBadge.upsert({
            where: { userId_badgeId: { userId: submitterId, badgeId: badges.FIRST_SUBMISSION } },
            update: {},
            create: { userId: submitterId, badgeId: badges.FIRST_SUBMISSION, earnedAt: reviewedAt },
          });
        }
        if (n === 5) {
          if (badges.TRUSTED_CONTRIBUTOR) {
            await tx.userBadge.upsert({
              where: { userId_badgeId: { userId: submitterId, badgeId: badges.TRUSTED_CONTRIBUTOR } },
              update: {},
              create: { userId: submitterId, badgeId: badges.TRUSTED_CONTRIBUTOR, earnedAt: reviewedAt },
            });
          }
          if (role === "STUDENT") {
            await tx.user.update({ where: { id: submitterId }, data: { role: "TRUSTED_CONTRIBUTOR" } });
            await tx.notification.create({
              data: {
                recipientId: submitterId,
                type: "ROLE_CHANGE",
                message: "You have been promoted to Trusted Contributor for having 5 approved resources!",
                link: "/dashboard",
                isRead: true,
                createdAt: reviewedAt,
              },
            });
          }
        }
      }

      if (it.reports) {
        const reporters = STUDENTS.map((s) => s.name).filter((n) => n !== it.who);
        for (const [k, r] of it.reports.entries()) {
          await tx.report.create({
            data: {
              userId: users.get(reporters[(i + k * 3) % reporters.length])!,
              resourceId: resource.id,
              reason: r.reason,
              customReason: r.custom ?? null,
              createdAt: ago(Math.max(1, it.daysAgo - 6 - k * 2)),
            },
          });
        }
      }
    });
    added++;
  }
  console.log(`  ${added} added, ${ITEMS.length - added} already there`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
