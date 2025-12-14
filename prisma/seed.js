import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seed...\n");

  // Create demo user
  console.log("Creating demo user...");
  const hashedPassword = await bcrypt.hash("Demo123", 10);
  
  const user = await prisma.user.upsert({
    where: { email: "demo@moodapp.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@moodapp.com",
      password: hashedPassword,
    },
  });
  
  console.log(`✓ Created user: ${user.email} (Password: Demo123)\n`);
  
  // Create sample moods
  console.log("Creating sample mood entries...");
  const today = new Date();
  const moods = ["Happy", "Sad", "Excited", "Calm", "Anxious", "Grateful", "Tired", "Energetic"];
  const notes = [
    "Had a great day at work!",
    "Feeling a bit down today",
    "Can't wait for the weekend!",
    "Peaceful morning meditation",
    "Stressful day ahead",
    "Thankful for my friends and family",
    "Need more sleep",
    "Ready to conquer the day!",
  ];
  
  for (let i = 0; i < 20; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    const moodIndex = i % moods.length;
    
    await prisma.mood.create({
      data: {
        mood: moods[moodIndex],
        note: notes[moodIndex],
        date: date,
        userId: user.id,
      },
    });
    
    console.log(`  ✓ Created mood entry ${i + 1}/20`);
  }
  
  console.log("Database seeded successfully!");
  console.log("Demo Credentials:");
  console.log("   Email: demo@moodapp.com");
  console.log("   Password: Demo123\n");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });