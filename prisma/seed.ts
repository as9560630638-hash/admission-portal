import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // System Settings
  await prisma.systemSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      fluctuatingFeesEnabled: false,
      walletRechargeEnabled: true,
      multipleFeePlansEnabled: false,
      nextYearAutoUpdateEnabled: true,
    },
  });

  // Universities
  const univ1 = await prisma.university.upsert({
    where: { code: "RMLAU" },
    update: {},
    create: {
      name: "Dr. Ram Manohar Lohia Avadh University",
      code: "RMLAU",
      location: "Faizabad Road",
      city: "Ayodhya",
      state: "Uttar Pradesh",
      phone: "05278-246248",
      email: "info@rmlau.ac.in",
      website: "www.rmlau.ac.in",
    },
  });

  const univ2 = await prisma.university.upsert({
    where: { code: "VBSPU" },
    update: {},
    create: {
      name: "Veer Bahadur Singh Purvanchal University",
      code: "VBSPU",
      location: "Jaunpur Road",
      city: "Jaunpur",
      state: "Uttar Pradesh",
      phone: "05452-252136",
      email: "info@vbspu.ac.in",
    },
  });

  // Colleges
  const col1 = await prisma.college.upsert({
    where: { code: "SHMC" },
    update: {},
    create: {
      name: "Shri Hari Memorial College",
      code: "SHMC",
      universityId: univ1.id,
      location: "Civil Lines",
      city: "Lucknow",
      state: "Uttar Pradesh",
      phone: "0522-2614001",
      email: "info@shmc.edu.in",
    },
  });

  const col2 = await prisma.college.upsert({
    where: { code: "BKSC" },
    update: {},
    create: {
      name: "Babu Kunwar Singh College",
      code: "BKSC",
      universityId: univ2.id,
      location: "Gandhi Nagar",
      city: "Varanasi",
      state: "Uttar Pradesh",
      phone: "0542-2502001",
    },
  });

  // Boards
  const board1 = await prisma.board.upsert({
    where: { code: "UPMSP" },
    update: {},
    create: {
      name: "UP Madhyamik Shiksha Parishad",
      code: "UPMSP",
      location: "Prayagraj",
      state: "Uttar Pradesh",
    },
  });

  // Computer Centres
  const center1 = await prisma.computerCenter.upsert({
    where: { code: "ABC001" },
    update: {},
    create: {
      name: "ABC Computer Centre",
      code: "ABC001",
      address: "Shop No. 12, Main Market",
      city: "Lucknow",
      state: "Uttar Pradesh",
      phone: "9876543210",
      email: "abc@computercentre.in",
      contactPerson: "Ramesh Kumar",
      walletBalance: 15000,
      status: "ACTIVE",
    },
  });

  const center2 = await prisma.computerCenter.upsert({
    where: { code: "XYZ002" },
    update: {},
    create: {
      name: "XYZ Tech Institute",
      code: "XYZ002",
      address: "Plot No. 45, Industrial Area",
      city: "Kanpur",
      state: "Uttar Pradesh",
      phone: "9876543211",
      email: "xyz@techinstitute.in",
      contactPerson: "Sita Devi",
      walletBalance: 8500,
      status: "ACTIVE",
    },
  });

  const center3 = await prisma.computerCenter.upsert({
    where: { code: "PQR003" },
    update: {},
    create: {
      name: "PQR Digital Academy",
      code: "PQR003",
      address: "Near Bus Stand, Gandhi Road",
      city: "Agra",
      state: "Uttar Pradesh",
      phone: "9876543212",
      email: "pqr@digitalacademy.in",
      contactPerson: "Mahesh Verma",
      walletBalance: 22000,
      status: "ACTIVE",
    },
  });

  const center4 = await prisma.computerCenter.upsert({
    where: { code: "LMN004" },
    update: {},
    create: {
      name: "LMN Skill Development Centre",
      code: "LMN004",
      address: "2nd Floor, Shastri Market",
      city: "Varanasi",
      state: "Uttar Pradesh",
      phone: "9876543213",
      email: "lmn@skillcentre.in",
      contactPerson: "Priya Sharma",
      walletBalance: 5000,
      status: "ACTIVE",
    },
  });

  // Users
  const hash = async (p: string) => bcrypt.hash(p, 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@admissionportal.in" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@admissionportal.in",
      passwordHash: await hash("Admin@123"),
      role: "ADMIN",
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@admissionportal.in" },
    update: {},
    create: {
      name: "Anjali Singh",
      email: "manager@admissionportal.in",
      passwordHash: await hash("Manager@123"),
      role: "MANAGER",
    },
  });

  const accountant = await prisma.user.upsert({
    where: { email: "accountant@admissionportal.in" },
    update: {},
    create: {
      name: "Suresh Gupta",
      email: "accountant@admissionportal.in",
      passwordHash: await hash("Accountant@123"),
      role: "ACCOUNTANT",
    },
  });

  await prisma.user.upsert({
    where: { email: "abc@computercentre.in" },
    update: {},
    create: {
      name: "Ramesh Kumar",
      email: "abc@computercentre.in",
      passwordHash: await hash("Center@123"),
      role: "CENTER",
      centerId: center1.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "xyz@techinstitute.in" },
    update: {},
    create: {
      name: "Sita Devi",
      email: "xyz@techinstitute.in",
      passwordHash: await hash("Center@123"),
      role: "CENTER",
      centerId: center2.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "pqr@digitalacademy.in" },
    update: {},
    create: {
      name: "Mahesh Verma",
      email: "pqr@digitalacademy.in",
      passwordHash: await hash("Center@123"),
      role: "CENTER",
      centerId: center3.id,
    },
  });

  // Courses for Computer Centres
  const courseNames = [
    { name: "MS Word", category: "Computer Course", duration: "3 Months", baseFee: 2500 },
    { name: "MS Excel", category: "Computer Course", duration: "3 Months", baseFee: 2500 },
    { name: "Tally Prime", category: "Computer Course", duration: "3 Months", baseFee: 3500 },
    { name: "Basic Computer", category: "Computer Course", duration: "2 Months", baseFee: 1500 },
    { name: "DCA", category: "Diploma", duration: "1 Year", baseFee: 8000 },
    { name: "PGDCA", category: "Diploma", duration: "1 Year", baseFee: 12000 },
    { name: "Graphic Design", category: "Computer Course", duration: "6 Months", baseFee: 6000 },
    { name: "MS Office Suite", category: "Computer Course", duration: "4 Months", baseFee: 3000 },
    { name: "Typing (Hindi/English)", category: "Computer Course", duration: "3 Months", baseFee: 2000 },
  ];

  const c1Courses: { id: string }[] = [];
  const c2Courses: { id: string }[] = [];
  const c3Courses: { id: string }[] = [];

  for (const c of courseNames.slice(0, 7)) {
    const existing = await prisma.course.findFirst({
      where: { name: c.name, centerId: center1.id },
    });
    if (!existing) {
      const created = await prisma.course.create({
        data: { ...c, centerId: center1.id },
      });
      c1Courses.push(created);
    } else {
      c1Courses.push(existing);
    }
  }

  for (const c of courseNames.slice(0, 6)) {
    const existing = await prisma.course.findFirst({
      where: { name: c.name, centerId: center2.id },
    });
    if (!existing) {
      const created = await prisma.course.create({
        data: { ...c, centerId: center2.id },
      });
      c2Courses.push(created);
    } else {
      c2Courses.push(existing);
    }
  }

  for (const c of courseNames.slice(2, 8)) {
    const existing = await prisma.course.findFirst({
      where: { name: c.name, centerId: center3.id },
    });
    if (!existing) {
      const created = await prisma.course.create({
        data: { ...c, centerId: center3.id },
      });
      c3Courses.push(created);
    } else {
      c3Courses.push(existing);
    }
  }

  // University Courses
  const univCourse1 = await prisma.course.findFirst({ where: { name: "BCA", universityId: univ1.id } }) ||
    await prisma.course.create({
      data: { name: "BCA", category: "Degree", duration: "3 Years", baseFee: 25000, universityId: univ1.id },
    });

  const univCourse2 = await prisma.course.findFirst({ where: { name: "BBA", universityId: univ1.id } }) ||
    await prisma.course.create({
      data: { name: "BBA", category: "Degree", duration: "3 Years", baseFee: 22000, universityId: univ1.id },
    });

  const colCourse1 = await prisma.course.findFirst({ where: { name: "B.Com", collegeId: col1.id } }) ||
    await prisma.course.create({
      data: { name: "B.Com", category: "Degree", duration: "3 Years", baseFee: 18000, collegeId: col1.id },
    });

  const boardCourse1 = await prisma.course.findFirst({ where: { name: "Class 12 (Science)", boardId: board1.id } }) ||
    await prisma.course.create({
      data: { name: "Class 12 (Science)", category: "Board", duration: "1 Year", baseFee: 5000, boardId: board1.id },
    });

  // Sample Student Admissions
  const appNos = [
    "AP2026001", "AP2026002", "AP2026003", "AP2026004", "AP2026005",
    "AP2026006", "AP2026007", "AP2026008", "AP2026009", "AP2026010",
    "AP2026011", "AP2026012",
  ];

  const sampleStudents = [
    { name: "Rahul Sharma", phone: "9988776601", email: "rahul@example.com", guardian: "Mohan Sharma", status: "APPROVED", docs: "VERIFIED", centerId: center1.id, courseId: c1Courses[4]?.id || c1Courses[0].id, totalFee: 8000, paidFee: 8000, sem: 2 },
    { name: "Priya Verma", phone: "9988776602", email: "priya@example.com", guardian: "Ram Verma", status: "APPROVED", docs: "VERIFIED", centerId: center1.id, courseId: c1Courses[0].id, totalFee: 2500, paidFee: 2500, sem: 1 },
    { name: "Amit Kumar", phone: "9988776603", email: "amit@example.com", guardian: "Suresh Kumar", status: "PENDING", docs: "PENDING", centerId: center2.id, courseId: c2Courses[2]?.id || c2Courses[0].id, totalFee: 3500, paidFee: 0, sem: 1 },
    { name: "Sunita Patel", phone: "9988776604", guardian: "Babu Patel", status: "APPROVED", docs: "INCOMPLETE", centerId: center2.id, courseId: c2Courses[0].id, totalFee: 2500, paidFee: 1500, sem: 1 },
    { name: "Vikram Singh", phone: "9988776605", guardian: "Govind Singh", status: "REJECTED", docs: "PENDING", centerId: center3.id, courseId: c3Courses[0]?.id || c1Courses[0].id, totalFee: 3500, paidFee: 0, sem: 1 },
    { name: "Meena Devi", phone: "9988776606", guardian: "Raju Devi", status: "APPROVED", docs: "VERIFIED", centerId: center1.id, courseId: c1Courses[1].id, totalFee: 2500, paidFee: 2500, sem: 1 },
    { name: "Suresh Yadav", phone: "9988776607", guardian: "Ramji Yadav", status: "APPROVED", docs: "VERIFIED", centerId: center3.id, courseId: c3Courses[1]?.id || c3Courses[0].id, totalFee: 2500, paidFee: 2500, sem: 1 },
    { name: "Kavita Mishra", phone: "9988776608", guardian: "Dinesh Mishra", status: "PENDING", docs: "PENDING", centerId: center1.id, courseId: c1Courses[5]?.id || c1Courses[4].id, totalFee: 12000, paidFee: 0, sem: 1 },
    { name: "Deepak Joshi", phone: "9988776609", guardian: "Manohar Joshi", status: "APPROVED", docs: "VERIFIED", courseId: univCourse1.id, universityId: univ1.id, totalFee: 25000, paidFee: 25000, sem: 2 },
    { name: "Anita Singh", phone: "9988776610", guardian: "Vinod Singh", status: "APPROVED", docs: "VERIFIED", courseId: colCourse1.id, collegeId: col1.id, totalFee: 18000, paidFee: 18000, sem: 1 },
    { name: "Rohit Gupta", phone: "9988776611", guardian: "Anil Gupta", status: "PENDING", docs: "INCOMPLETE", centerId: center4.id, courseId: c1Courses[2].id, totalFee: 2500, paidFee: 0, sem: 1 },
    { name: "Pooja Tiwari", phone: "9988776612", guardian: "Shyam Tiwari", status: "APPROVED", docs: "VERIFIED", centerId: center2.id, courseId: c2Courses[4]?.id || c2Courses[0].id, totalFee: 8000, paidFee: 4000, sem: 1 },
  ];

  const admissions: { id: string }[] = [];

  for (let i = 0; i < sampleStudents.length; i++) {
    const s = sampleStudents[i];
    const existing = await prisma.studentAdmission.findUnique({ where: { applicationNo: appNos[i] } });
    if (!existing) {
      const adm = await prisma.studentAdmission.create({
        data: {
          applicationNo: appNos[i],
          studentName: s.name,
          phone: s.phone,
          email: s.email,
          guardianName: s.guardian,
          address: "123, Sample Street",
          city: "Lucknow",
          state: "Uttar Pradesh",
          centerId: s.centerId,
          collegeId: (s as any).collegeId,
          universityId: (s as any).universityId,
          courseId: s.courseId,
          status: s.status,
          docsStatus: s.docs,
          totalFee: s.totalFee,
          paidFee: s.paidFee,
          currentSemester: s.sem,
          createdById: manager.id,
        },
      });
      admissions.push(adm);

      // Add document items
      const docTypes = ["ID Proof", "Photo", "Marksheet", "Birth Certificate"];
      for (const dt of docTypes) {
        await prisma.documentItem.create({
          data: {
            admissionId: adm.id,
            docType: dt,
            status: s.docs === "VERIFIED" ? "VERIFIED" : s.docs === "INCOMPLETE" ? "MISSING" : "PENDING",
            verifiedAt: s.docs === "VERIFIED" ? new Date() : null,
          },
        });
      }

      // Fee transactions for paid admissions
      if (s.paidFee > 0) {
        await prisma.feeTransaction.create({
          data: {
            admissionId: adm.id,
            amount: s.paidFee,
            paymentMode: "Cash",
            referenceNo: `REC${appNos[i]}`,
            semester: 1,
            recordedById: accountant.id,
          },
        });
      }
    } else {
      admissions.push(existing);
    }
  }

  // Wallet Transactions
  const walletData = [
    { centerId: center1.id, amount: 20000, type: "RECHARGE", note: "Initial wallet credit" },
    { centerId: center1.id, amount: 5000, type: "DEDUCTION", note: "Fee payment deducted" },
    { centerId: center2.id, amount: 10000, type: "RECHARGE", note: "Monthly recharge" },
    { centerId: center2.id, amount: 1500, type: "DEDUCTION", note: "Service fee" },
    { centerId: center3.id, amount: 25000, type: "RECHARGE", note: "Quarterly recharge" },
    { centerId: center3.id, amount: 3000, type: "DEDUCTION", note: "Processing fee" },
  ];

  const existingWalletTxns = await prisma.walletTransaction.count();
  if (existingWalletTxns === 0) {
    for (const w of walletData) {
      await prisma.walletTransaction.create({ data: w });
    }
  }

  // Issue Tickets
  const issueData = [
    { ticketNo: "IS-1001", centerId: center1.id, title: "Fee mismatch in portal", description: "The fee shown for DCA course is different from what was agreed.", category: "Fee Issue", status: "OPEN" },
    { ticketNo: "IS-1002", centerId: center2.id, title: "Login issue for student portal", description: "Cannot access the student records section after last update.", category: "Technical Issue", status: "IN_PROGRESS" },
    { ticketNo: "IS-1003", centerId: center3.id, title: "Document upload not working", description: "PDF uploads fail with error code 500.", category: "Technical Issue", status: "RESOLVED", resolution: "Server storage expanded, issue resolved." },
    { ticketNo: "IS-1004", centerId: center1.id, title: "Wrong centre code in certificate", description: "Generated certificates show wrong centre code.", category: "Document Issue", status: "OPEN" },
    { ticketNo: "IS-1005", centerId: center4.id, title: "Wallet balance not updating", description: "Recharged wallet but balance not reflected.", category: "Fee Issue", status: "IN_PROGRESS" },
  ];

  for (const issue of issueData) {
    const existing = await prisma.issueTicket.findUnique({ where: { ticketNo: issue.ticketNo } });
    if (!existing) {
      await prisma.issueTicket.create({ data: issue });
    }
  }

  // Activity Logs
  const existingLogs = await prisma.activityLog.count();
  if (existingLogs === 0) {
    const logData = [
      { actorId: admin.id, role: "ADMIN", action: "CREATED_CENTER", entityType: "ComputerCenter", details: "ABC Computer Centre created" },
      { actorId: admin.id, role: "ADMIN", action: "CREATED_CENTER", entityType: "ComputerCenter", details: "XYZ Tech Institute created" },
      { actorId: manager.id, role: "MANAGER", action: "ADMISSION_CREATED", entityType: "StudentAdmission", details: "AP2026001 - Rahul Sharma admitted to DCA" },
      { actorId: manager.id, role: "MANAGER", action: "ADMISSION_APPROVED", entityType: "StudentAdmission", details: "AP2026001 approved" },
      { actorId: accountant.id, role: "ACCOUNTANT", action: "FEE_RECORDED", entityType: "FeeTransaction", details: "₹8,000 collected for AP2026001" },
      { actorId: admin.id, role: "ADMIN", action: "WALLET_RECHARGED", entityType: "WalletTransaction", details: "ABC Centre wallet recharged with ₹20,000" },
    ];
    for (const log of logData) {
      await prisma.activityLog.create({ data: log });
    }
  }

  console.log("✅ Seeding complete!");
  console.log("\n📋 Demo Login Credentials:");
  console.log("  Admin:      admin@admissionportal.in / Admin@123");
  console.log("  Manager:    manager@admissionportal.in / Manager@123");
  console.log("  Accountant: accountant@admissionportal.in / Accountant@123");
  console.log("  Centre:     abc@computercentre.in / Center@123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
