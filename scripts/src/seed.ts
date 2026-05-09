import { db, usersTable, threatReportsTable, analysesTable } from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  const adminHash = await bcrypt.hash("admin123!", 12);
  const userHash = await bcrypt.hash("user123!", 12);

  const [admin] = await db
    .insert(usersTable)
    .values({
      name: "SafeLink Admin",
      email: "admin@safelink.io",
      passwordHash: adminHash,
      role: "admin",
      isActive: true,
    })
    .onConflictDoNothing()
    .returning();

  const [demoUser] = await db
    .insert(usersTable)
    .values({
      name: "Demo User",
      email: "demo@safelink.io",
      passwordHash: userHash,
      role: "user",
      isActive: true,
    })
    .onConflictDoNothing()
    .returning();

  console.log("Users seeded:", admin ? "admin created" : "admin exists", demoUser ? "/ demo created" : "/ demo exists");

  await db
    .insert(threatReportsTable)
    .values([
      {
        title: "Mass SMS Phishing Campaign Targeting Bank Customers",
        description: "A large-scale smishing campaign impersonating major banks is sending fake account suspension alerts. Messages contain shortened URLs leading to credential harvesting pages.",
        severity: "critical",
      },
      {
        title: "AI-Generated Deepfake CEO Fraud Surge",
        description: "Attackers are using AI-generated audio deepfakes of executive voices to authorize fraudulent wire transfers. Multiple organizations have reported losses exceeding $500K.",
        severity: "high",
      },
      {
        title: "Typosquatting Attack on Popular Package Managers",
        description: "Malicious npm packages with names similar to popular libraries have been discovered. These packages contain data exfiltration code targeting developer environments.",
        severity: "high",
      },
      {
        title: "WhatsApp Business Impersonation Scam",
        description: "Fraudsters are impersonating WhatsApp Business accounts to offer fake job opportunities and collect personal information and upfront fees from victims.",
        severity: "medium",
      },
      {
        title: "Fake Invoice Email Campaign",
        description: "A widespread phishing campaign using fake invoice emails with malicious PDF attachments. Documents exploit browser vulnerabilities to deploy information-stealing malware.",
        severity: "high",
      },
      {
        title: "Romance Scam Operation Dismantled",
        description: "Law enforcement disrupted a large-scale romance scam operation that used AI-generated profile photos and scripted conversation to defraud victims of cryptocurrency.",
        severity: "medium",
      },
      {
        title: "QR Code Phishing (Quishing) Rising Trend",
        description: "Attackers are embedding malicious QR codes in physical mail and digital flyers to bypass email security filters. Codes redirect to credential phishing pages.",
        severity: "medium",
      },
      {
        title: "Social Engineering via LinkedIn Job Offers",
        description: "Sophisticated actors are using fake LinkedIn recruiter profiles to send malware-laden 'coding challenges' to software developers, particularly targeting crypto and fintech sectors.",
        severity: "high",
      },
    ])
    .onConflictDoNothing();

  console.log("Threat reports seeded.");

  if (demoUser) {
    await db.insert(analysesTable).values([
      {
        userId: demoUser.id,
        type: "text",
        content: "URGENT: Your bank account has been suspended. Click here to verify your identity immediately.",
        riskScore: 92,
        threatLevel: "critical",
        aiExplanation: "This message exhibits multiple high-confidence phishing indicators including false urgency, account suspension threat, and an implicit link to an external verification page.",
        indicators: ["False urgency language", "Account suspension threat", "Impersonation of financial institution", "Social engineering pressure"],
        recommendations: ["Do not click any links", "Contact your bank directly via official channels", "Report the message to your bank's fraud team", "Block the sender"],
        metadata: { source: "SMS" },
      },
      {
        userId: demoUser.id,
        type: "link",
        content: "http://paypa1-secure.verify-account.xyz/login",
        riskScore: 97,
        threatLevel: "critical",
        aiExplanation: "URL analysis reveals severe phishing indicators: typosquatting of PayPal brand (paypa1), deceptive subdomain structure (verify-account), suspicious TLD (.xyz), and login page on non-official domain.",
        indicators: ["Typosquatting detected", "Suspicious TLD (.xyz)", "Deceptive subdomain", "Non-official login page", "Recently registered domain pattern"],
        recommendations: ["Do not visit this URL", "Report to your browser's phishing database", "Alert anyone who may have received this link"],
        metadata: { url: "http://paypa1-secure.verify-account.xyz/login" },
      },
      {
        userId: demoUser.id,
        type: "text",
        content: "Hey! Long time no see. I wanted to let you know about this amazing investment opportunity in crypto that has been giving me 40% monthly returns.",
        riskScore: 75,
        threatLevel: "high",
        aiExplanation: "This message contains classic investment fraud indicators. The promise of unrealistically high returns (40% monthly), unsolicited outreach, and appeal to social familiarity are all hallmarks of cryptocurrency investment scams.",
        indicators: ["Unrealistic returns promised", "Unsolicited investment pitch", "Cryptocurrency angle", "Social familiarity manipulation"],
        recommendations: ["Do not invest based on unsolicited advice", "Verify the person's identity through another channel", "Research any investment opportunity independently"],
        metadata: { source: "WhatsApp" },
      },
      {
        userId: demoUser.id,
        type: "link",
        content: "https://github.com/microsoft/vscode",
        riskScore: 2,
        threatLevel: "safe",
        aiExplanation: "This URL points to the official Microsoft VS Code repository on GitHub. No security threats detected. The domain is github.com (verified legitimate), the path resolves to a well-known open source project.",
        indicators: [],
        recommendations: ["URL appears safe to visit"],
        metadata: { url: "https://github.com/microsoft/vscode" },
      },
    ]).onConflictDoNothing();

    console.log("Demo analyses seeded.");
  }

  console.log("Seeding complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
