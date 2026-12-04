/**
 * Starter data. Safe to run many times (everything is an upsert).
 *   npx prisma db seed
 * Accounts come from .env (SEED_ADMIN_* and SEED_STUDENT_*), so no password is written in code.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";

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

function slugify(text: string) {
  return text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function upsertUser(email: string | undefined, password: string | undefined, username: string, role: "ADMIN" | "STUDENT") {
  if (!email || !password) {
    console.log(`  skipped ${role.toLowerCase()} account (set the SEED_* variables in .env)`);
    return;
  }
  const passwordHash = await hash(password);
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { role, isSuspended: false, passwordHash },
    create: { email: email.toLowerCase(), username, passwordHash, role },
  });
  console.log(`  ${role.toLowerCase()} account ready: ${email}`);
}

async function main() {
  console.log("Seeding accounts…");
  await upsertUser(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "admin", "ADMIN");
  await upsertUser(process.env.SEED_STUDENT_EMAIL, process.env.SEED_STUDENT_PASSWORD, "demo_student", "STUDENT");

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

  console.log("Done.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
