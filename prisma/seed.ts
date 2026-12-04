/**
 * Starter data. Safe to run many times (everything is an upsert).
 *   npx prisma db seed
 * Accounts come from .env (SEED_ADMIN_* and SEED_STUDENT_*), so no password is written in code.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import type { Difficulty, ResourceFormat } from "../src/generated/prisma/enums";
import { normalizeUrl } from "../src/lib/url";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL! }),
});

const CATEGORIES: { name: string; description: string; topics: string[] }[] = [
  { name: "Programming Fundamentals", description: "First steps in programming: C, C++, Java, Python basics.", topics: ["C Programming", "C++ Basics", "Python Basics", "Object-Oriented Programming"] },
  { name: "Data Structures & Algorithms", description: "Core DSA for exams, contests and interviews.", topics: ["Arrays & Linked Lists", "Trees & Graphs", "Dynamic Programming", "Sorting & Searching"] },
  { name: "Web Development", description: "Front-end, back-end and full-stack web.", topics: ["HTML & CSS", "JavaScript", "React & Next.js", "REST APIs"] },
  { name: "Databases", description: "SQL, database design and NoSQL.", topics: ["SQL", "Normalization", "Transactions & Indexing"] },
  { name: "Operating Systems", description: "Processes, memory, scheduling and file systems.", topics: ["CPU Scheduling", "Memory Management", "Concurrency & Deadlocks"] },
  { name: "Computer Networks", description: "Protocols, layers and the internet.", topics: ["TCP/IP", "Routing", "Network Security Basics"] },
  { name: "Machine Learning & AI", description: "Classic ML, deep learning and AI foundations.", topics: ["Linear Regression", "Neural Networks", "Search & Planning"] },
  { name: "Software Engineering", description: "Design patterns, testing and teamwork.", topics: ["Design Patterns", "SOLID Principles", "Git & GitHub", "Testing"] },
  { name: "Computer Security", description: "Cryptography, web security and secure coding.", topics: ["Cryptography", "Web Security (OWASP)"] },
  { name: "Mathematics for CS", description: "Discrete math, probability and linear algebra.", topics: ["Discrete Mathematics", "Probability & Statistics", "Linear Algebra"] },
];

const BADGES = [
  { code: "FIRST_SUBMISSION", name: "First Submission", description: "Had a first resource approved.", icon: "Award" },
  { code: "TOP_REVIEWER", name: "Top Reviewer", description: "Wrote 10 helpful reviews.", icon: "MessageSquareHeart" },
  { code: "BUG_HUNTER", name: "Bug Hunter", description: "Reported 5 broken or outdated links that were confirmed.", icon: "Bug" },
  { code: "TRUSTED_CONTRIBUTOR", name: "Trusted Contributor", description: "Had 5 resources approved.", icon: "BadgeCheck" },
  { code: "STREAK_7_DAYS", name: "7-Day Streak", description: "Studied 7 days in a row.", icon: "Flame" },
];

// Real, free, well-known resources so the pages are not empty. Every link was checked by hand.
const RESOURCES: {
  title: string;
  url: string;
  summary: string;
  category: string;
  topic: string | null;
  difficulty: Difficulty;
  format: ResourceFormat;
}[] = [
  { title: "Harvard CS50x: Introduction to Computer Science", url: "https://cs50.harvard.edu/x/", summary: "Harvard's famous first course in programming, from C to Python, SQL and the web, with free lectures and problem sets.", category: "Programming Fundamentals", topic: "C Programming", difficulty: "BEGINNER", format: "COURSE_LINK" },
  { title: "The Official Python Tutorial", url: "https://docs.python.org/3/tutorial/", summary: "The Python team's own walk-through of the language, from variables and loops to classes and modules.", category: "Programming Fundamentals", topic: "Python Basics", difficulty: "BEGINNER", format: "ARTICLE" },
  { title: "MIT 6.006 Introduction to Algorithms", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", summary: "Full MIT lectures, notes and problem sets on sorting, hashing, graphs and dynamic programming.", category: "Data Structures & Algorithms", topic: "Sorting & Searching", difficulty: "INTERMEDIATE", format: "COURSE_LINK" },
  { title: "VisuAlgo: Algorithms Animated", url: "https://visualgo.net/", summary: "Step-by-step animations of data structures and algorithms, so you can watch a heap, BST or graph search work.", category: "Data Structures & Algorithms", topic: "Trees & Graphs", difficulty: "BEGINNER", format: "TOOL" },
  { title: "MDN Web Docs", url: "https://developer.mozilla.org/", summary: "The standard reference for HTML, CSS and JavaScript, with clear guides and examples for every feature.", category: "Web Development", topic: "HTML & CSS", difficulty: "BEGINNER", format: "ARTICLE" },
  { title: "freeCodeCamp", url: "https://www.freecodecamp.org/", summary: "A free, self-paced curriculum where you learn web development by building real projects and earning certificates.", category: "Web Development", topic: "JavaScript", difficulty: "BEGINNER", format: "COURSE_LINK" },
  { title: "SQLBolt: Learn SQL Interactively", url: "https://sqlbolt.com/", summary: "Short interactive lessons where you write SQL queries in the browser and see the results at once.", category: "Databases", topic: "SQL", difficulty: "BEGINNER", format: "TOOL" },
  { title: "Use The Index, Luke!", url: "https://use-the-index-luke.com/", summary: "A free book that explains how database indexes really work and how to write SQL that uses them well.", category: "Databases", topic: "Transactions & Indexing", difficulty: "ADVANCED", format: "BOOK" },
  { title: "Operating Systems: Three Easy Pieces (OSTEP)", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/", summary: "A free, friendly textbook on virtualization, concurrency and persistence, used by many OS courses.", category: "Operating Systems", topic: "Concurrency & Deadlocks", difficulty: "INTERMEDIATE", format: "BOOK" },
  { title: "Beej's Guide to Network Programming", url: "https://beej.us/guide/bgnet/", summary: "A practical, funny guide to writing networked programs in C with sockets, TCP and UDP.", category: "Computer Networks", topic: "TCP/IP", difficulty: "INTERMEDIATE", format: "BOOK" },
  { title: "Neural Networks and Deep Learning", url: "http://neuralnetworksanddeeplearning.com/", summary: "A free online book that builds a neural network from scratch and explains backpropagation step by step.", category: "Machine Learning & AI", topic: "Neural Networks", difficulty: "ADVANCED", format: "BOOK" },
  { title: "Refactoring.Guru: Design Patterns", url: "https://refactoring.guru/design-patterns", summary: "Every classic design pattern explained with pictures, real-world analogies and code in many languages.", category: "Software Engineering", topic: "Design Patterns", difficulty: "INTERMEDIATE", format: "ARTICLE" },
  { title: "Pro Git Book", url: "https://git-scm.com/book/en/v2", summary: "The complete official book on Git, from the first commit to branching, rebasing and GitHub workflows.", category: "Software Engineering", topic: "Git & GitHub", difficulty: "BEGINNER", format: "BOOK" },
  { title: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/", summary: "The ten most critical web application security risks, with examples and how to prevent each one.", category: "Computer Security", topic: "Web Security (OWASP)", difficulty: "INTERMEDIATE", format: "ARTICLE" },
  { title: "3Blue1Brown: Essence of Linear Algebra", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", summary: "A short video series that makes vectors, matrices and eigenvalues click through beautiful animations.", category: "Mathematics for CS", topic: "Linear Algebra", difficulty: "BEGINNER", format: "VIDEO" },
];

function slugify(text: string) {
  return text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function upsertUser(email: string | undefined, password: string | undefined, name: string, role: "ADMIN" | "STUDENT") {
  if (!email || !password) {
    console.log(`  skipped ${role.toLowerCase()} account (set the SEED_* variables in .env)`);
    return;
  }
  const passwordHash = await hash(password);
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { name, role, isSuspended: false, passwordHash },
    create: { email: email.toLowerCase(), name, passwordHash, role },
  });
  console.log(`  ${role.toLowerCase()} account ready: ${email}`);
}

async function main() {
  console.log("Seeding accounts…");
  await upsertUser(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "Admin", "ADMIN");
  await upsertUser(process.env.SEED_STUDENT_EMAIL, process.env.SEED_STUDENT_PASSWORD, "Demo Student", "STUDENT");

  console.log("Seeding categories and topics…");
  for (const c of CATEGORIES) {
    const category = await prisma.category.upsert({
      where: { name: c.name },
      update: { description: c.description },
      create: { name: c.name, slug: slugify(c.name), description: c.description },
    });
    for (const topic of c.topics) {
      await prisma.topic.upsert({
        where: { categoryId_name: { categoryId: category.id, name: topic } },
        update: { isApproved: true },
        create: { name: topic, categoryId: category.id, isApproved: true },
      });
    }
  }

  console.log("Seeding badges…");
  for (const b of BADGES) {
    await prisma.badge.upsert({ where: { code: b.code }, update: b, create: b });
  }

  console.log("Seeding sample resources…");
  const admin = process.env.SEED_ADMIN_EMAIL
    ? await prisma.user.findUnique({ where: { email: process.env.SEED_ADMIN_EMAIL.toLowerCase() } })
    : null;
  if (!admin) {
    console.log("  skipped resources (the admin account is needed as their submitter)");
  } else {
    let added = 0;
    for (const r of RESOURCES) {
      const url = normalizeUrl(r.url)!;
      // Safe to run again: a link that is already in the library is left alone.
      if (await prisma.resource.findFirst({ where: { url }, select: { id: true } })) continue;
      const category = await prisma.category.findUniqueOrThrow({ where: { name: r.category } });
      const topic = r.topic
        ? await prisma.topic.findUnique({ where: { categoryId_name: { categoryId: category.id, name: r.topic } } })
        : null;
      await prisma.resource.create({
        data: {
          title: r.title,
          url,
          summary: r.summary,
          difficulty: r.difficulty,
          format: r.format,
          categoryId: category.id,
          topicId: topic?.id ?? null,
          submitterId: admin.id,
          status: "APPROVED",
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      });
      added++;
    }
    console.log(`  ${added} new resources added (${RESOURCES.length - added} were already there)`);
  }

  console.log("Done.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
