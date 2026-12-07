import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const hash = async (p: string) => bcrypt.hash(p, 10);

async function main() {
  console.log("🌱 Seeding database...");

  // ── System Settings ─────────────────────────────────────────────────────────
  // Admin Secondary PIN: SecurePin@123  (hashed below)
  await prisma.systemSetting.upsert({
    where: { id: "singleton" },
    update: { secondaryPinHash: await hash("SecurePin@123") },
    create: {
      id: "singleton",
      fluctuatingFeesEnabled: false,
      walletRechargeEnabled: true,
      multipleFeePlansEnabled: false,
      nextYearAutoUpdateEnabled: true,
      secondaryPinHash: await hash("SecurePin@123"),
    },
  });

  // ── Universities ─────────────────────────────────────────────────────────────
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

  // ── Colleges ─────────────────────────────────────────────────────────────────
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

  await prisma.college.upsert({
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

  // ── Boards ───────────────────────────────────────────────────────────────────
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

  // ── Users ────────────────────────────────────────────────────────────────────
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

  const manager1 = await prisma.user.upsert({
    where: { email: "manager@admissionportal.in" },
    update: {},
    create: {
      name: "Anjali Singh",
      email: "manager@admissionportal.in",
      passwordHash: await hash("Manager@123"),
      role: "MANAGER",
    },
  });

  const manager2 = await prisma.user.upsert({
    where: { email: "manager2@admissionportal.in" },
    update: {},
    create: {
      name: "Rakesh Tiwari",
      email: "manager2@admissionportal.in",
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

  // Coordinator users
  const coord1 = await prisma.user.upsert({
    where: { email: "coord1@admissionportal.in" },
    update: {},
    create: {
      name: "Pooja Pandey",
      email: "coord1@admissionportal.in",
      passwordHash: await hash("Coord@123"),
      role: "COORDINATOR",
    },
  });

  const coord2 = await prisma.user.upsert({
    where: { email: "coord2@admissionportal.in" },
    update: {},
    create: {
      name: "Vikas Chaurasia",
      email: "coord2@admissionportal.in",
      passwordHash: await hash("Coord@123"),
      role: "COORDINATOR",
    },
  });

  // ── Computer Centres (with manager + coordinator assigned) ───────────────────
  const center1 = await prisma.computerCenter.upsert({
    where: { code: "ABC001" },
    update: { managerId: manager1.id, coordinatorId: coord1.id },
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
      managerId: manager1.id,
      coordinatorId: coord1.id,
    },
  });

  const center2 = await prisma.computerCenter.upsert({
    where: { code: "XYZ002" },
    update: { managerId: manager2.id, coordinatorId: coord2.id },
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
      managerId: manager2.id,
      coordinatorId: coord2.id,
    },
  });

  const center3 = await prisma.computerCenter.upsert({
    where: { code: "PQR003" },
    update: { managerId: manager1.id, coordinatorId: coord1.id },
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
      managerId: manager1.id,
      coordinatorId: coord1.id,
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

  // Centre login users
  const centerUser1 = await prisma.user.upsert({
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

  // ── Course Category Tree ──────────────────────────────────────────────────────
  const catComputer = await prisma.courseCategory.upsert({
    where: { id: "cat-computer" },
    update: {},
    create: {
      id: "cat-computer",
      name: "Computer Courses",
      description: "Short-term computer skill programmes",
    },
  });

  const catDiploma = await prisma.courseCategory.upsert({
    where: { id: "cat-diploma" },
    update: {},
    create: {
      id: "cat-diploma",
      name: "Diploma Programmes",
      description: "One to two year diploma programmes",
    },
  });

  const catDegree = await prisma.courseCategory.upsert({
    where: { id: "cat-degree" },
    update: {},
    create: {
      id: "cat-degree",
      name: "Degree Programmes",
      description: "Three year university degree programmes",
    },
  });

  const subMS = await prisma.courseSubcategory.upsert({
    where: { id: "sub-ms-office" },
    update: {},
    create: {
      id: "sub-ms-office",
      name: "MS Office",
      description: "Microsoft Office application courses",
      categoryId: catComputer.id,
    },
  });

  const subGraphics = await prisma.courseSubcategory.upsert({
    where: { id: "sub-graphics" },
    update: {},
    create: {
      id: "sub-graphics",
      name: "Graphics & Design",
      description: "Digital design and multimedia courses",
      categoryId: catComputer.id,
    },
  });

  const subAccounts = await prisma.courseSubcategory.upsert({
    where: { id: "sub-accounts" },
    update: {},
    create: {
      id: "sub-accounts",
      name: "Accounts & Finance",
      description: "Accounting and finance software courses",
      categoryId: catComputer.id,
    },
  });

  const subPGDCA = await prisma.courseSubcategory.upsert({
    where: { id: "sub-pgdca" },
    update: {},
    create: {
      id: "sub-pgdca",
      name: "PG Diploma",
      description: "Post-graduate diploma programmes",
      categoryId: catDiploma.id,
    },
  });

  // ── Courses for Computer Centres ─────────────────────────────────────────────
  const courseNames = [
    { name: "MS Word", category: "Computer Course", subcategoryId: subMS.id, categoryId: catComputer.id, duration: "3 Months", baseFee: 2500 },
    { name: "MS Excel", category: "Computer Course", subcategoryId: subMS.id, categoryId: catComputer.id, duration: "3 Months", baseFee: 2500 },
    { name: "Tally Prime", category: "Computer Course", subcategoryId: subAccounts.id, categoryId: catComputer.id, duration: "3 Months", baseFee: 3500 },
    { name: "Basic Computer", category: "Computer Course", categoryId: catComputer.id, duration: "2 Months", baseFee: 1500 },
    { name: "DCA", category: "Diploma", categoryId: catDiploma.id, duration: "1 Year", baseFee: 8000 },
    { name: "PGDCA", category: "Diploma", subcategoryId: subPGDCA.id, categoryId: catDiploma.id, duration: "1 Year", baseFee: 12000 },
    { name: "Graphic Design", category: "Computer Course", subcategoryId: subGraphics.id, categoryId: catComputer.id, duration: "6 Months", baseFee: 6000 },
    { name: "MS Office Suite", category: "Computer Course", subcategoryId: subMS.id, categoryId: catComputer.id, duration: "4 Months", baseFee: 3000 },
    { name: "Typing (Hindi/English)", category: "Computer Course", categoryId: catComputer.id, duration: "3 Months", baseFee: 2000 },
  ];

  const c1Courses: { id: string }[] = [];
  const c2Courses: { id: string }[] = [];
  const c3Courses: { id: string }[] = [];

  for (const c of courseNames.slice(0, 7)) {
    const existing = await prisma.course.findFirst({ where: { name: c.name, centerId: center1.id } });
    if (!existing) {
      c1Courses.push(await prisma.course.create({ data: { ...c, centerId: center1.id } }));
    } else {
      c1Courses.push(existing);
    }
  }

  for (const c of courseNames.slice(0, 6)) {
    const existing = await prisma.course.findFirst({ where: { name: c.name, centerId: center2.id } });
    if (!existing) {
      c2Courses.push(await prisma.course.create({ data: { ...c, centerId: center2.id } }));
    } else {
      c2Courses.push(existing);
    }
  }

  for (const c of courseNames.slice(2, 8)) {
    const existing = await prisma.course.findFirst({ where: { name: c.name, centerId: center3.id } });
    if (!existing) {
      c3Courses.push(await prisma.course.create({ data: { ...c, centerId: center3.id } }));
    } else {
      c3Courses.push(existing);
    }
  }

  // University / College / Board courses
  const univCourse1 = await prisma.course.findFirst({ where: { name: "BCA", universityId: univ1.id } }) ||
    await prisma.course.create({
      data: { name: "BCA", category: "Degree", categoryId: catDegree.id, duration: "3 Years", baseFee: 25000, universityId: univ1.id },
    });

  const univCourse2 = await prisma.course.findFirst({ where: { name: "BBA", universityId: univ1.id } }) ||
    await prisma.course.create({
      data: { name: "BBA", category: "Degree", categoryId: catDegree.id, duration: "3 Years", baseFee: 22000, universityId: univ1.id },
    });

  const colCourse1 = await prisma.course.findFirst({ where: { name: "B.Com", collegeId: col1.id } }) ||
    await prisma.course.create({
      data: { name: "B.Com", category: "Degree", categoryId: catDegree.id, duration: "3 Years", baseFee: 18000, collegeId: col1.id },
    });

  await prisma.course.findFirst({ where: { name: "Class 12 (Science)", boardId: board1.id } }) ||
    await prisma.course.create({
      data: { name: "Class 12 (Science)", category: "Board", duration: "1 Year", baseFee: 5000, boardId: board1.id },
    });

  // ── Course Timelines (Year-wise & Semester-wise examples) ────────────────────
  const dcaCourse = c1Courses[4];
  const pgdcaCourse = c1Courses[5];

  if (dcaCourse) {
    const existing = await prisma.courseTimeline.findFirst({ where: { courseId: dcaCourse.id, label: "1 Year (Year-wise)" } });
    if (!existing) {
      await prisma.courseTimeline.createMany({
        data: [
          { courseId: dcaCourse.id, label: "1 Year (Year-wise)", durationMonths: 12, billingMode: "YEAR_WISE", totalFee: 8000, yearFee: 8000 },
          { courseId: dcaCourse.id, label: "1 Year (Semester-wise)", durationMonths: 12, billingMode: "SEMESTER_WISE", totalFee: 8000, semesterFee: 4000 },
        ],
      });
    }
  }

  if (pgdcaCourse) {
    const existing = await prisma.courseTimeline.findFirst({ where: { courseId: pgdcaCourse.id, label: "1 Year (Year-wise)" } });
    if (!existing) {
      await prisma.courseTimeline.createMany({
        data: [
          { courseId: pgdcaCourse.id, label: "1 Year (Year-wise)", durationMonths: 12, billingMode: "YEAR_WISE", totalFee: 12000, yearFee: 12000 },
          { courseId: pgdcaCourse.id, label: "1 Year (Semester-wise)", durationMonths: 12, billingMode: "SEMESTER_WISE", totalFee: 12000, semesterFee: 6000 },
        ],
      });
    }
  }

  // BCA university course — 3 year semester-wise
  const existing3yr = await prisma.courseTimeline.findFirst({ where: { courseId: univCourse1.id } });
  if (!existing3yr) {
    await prisma.courseTimeline.createMany({
      data: [
        { courseId: univCourse1.id, label: "3 Years (Year-wise)", durationMonths: 36, billingMode: "YEAR_WISE", totalFee: 25000, yearFee: 8333 },
        { courseId: univCourse1.id, label: "3 Years (Semester-wise)", durationMonths: 36, billingMode: "SEMESTER_WISE", totalFee: 25000, semesterFee: 4167 },
      ],
    });
  }

  // ── Flexible Discounts ────────────────────────────────────────────────────────
  const existingDiscount = await prisma.discount.findFirst({ where: { name: "New Student Flat Discount" } });
  if (!existingDiscount) {
    await prisma.discount.createMany({
      data: [
        {
          name: "New Student Flat Discount",
          scope: "GLOBAL",
          type: "FLAT",
          value: 500,
          isActive: true,
        },
        {
          name: "Computer Course 10% Off",
          scope: "CATEGORY",
          type: "PERCENTAGE",
          value: 10,
          categoryId: catComputer.id,
          isActive: true,
        },
        {
          name: "DCA Early Bird",
          scope: "COURSE",
          type: "FLAT",
          value: 1000,
          courseId: dcaCourse?.id,
          isActive: false,
          validUntil: new Date("2026-12-31"),
        },
      ],
    });
  }

  // ── Sample Student Admissions (with expanded fields) ─────────────────────────
  const appNos = [
    "AP2026001", "AP2026002", "AP2026003", "AP2026004", "AP2026005",
    "AP2026006", "AP2026007", "AP2026008", "AP2026009", "AP2026010",
    "AP2026011", "AP2026012",
  ];

  const sampleStudents = [
    {
      applicationNo: "AP2026001", firstName: "Rahul", lastName: "Sharma",
      fatherName: "Mohan Sharma", motherName: "Sunita Sharma",
      phone: "9988776601", alternatePhone: "9988776650",
      email: "rahul@example.com", alternateEmail: "rahuls@gmail.com",
      aadharNo: "123456789012", apaarId: "APAAR001234", debId: "DEB001234",
      guardianName: "Mohan Sharma", status: "APPROVED", docs: "VERIFIED",
      centerId: center1.id, courseId: c1Courses[4]?.id || c1Courses[0].id, totalFee: 8000, paidFee: 8000, sem: 2,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026002", firstName: "Priya", lastName: "Verma",
      fatherName: "Ram Verma", motherName: "Lata Verma",
      phone: "9988776602", email: "priya@example.com",
      aadharNo: "234567890123", apaarId: "APAAR001235",
      guardianName: "Ram Verma", status: "APPROVED", docs: "VERIFIED",
      centerId: center1.id, courseId: c1Courses[0].id, totalFee: 2500, paidFee: 2500, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026003", firstName: "Amit", lastName: "Kumar",
      fatherName: "Suresh Kumar", motherName: "Kamla Devi",
      phone: "9988776603", email: "amit@example.com",
      aadharNo: "345678901234",
      guardianName: "Suresh Kumar", status: "PENDING", docs: "PENDING",
      centerId: center2.id, courseId: c2Courses[2]?.id || c2Courses[0].id, totalFee: 3500, paidFee: 0, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026004", firstName: "Sunita", lastName: "Patel",
      fatherName: "Babu Patel", motherName: "Geeta Patel",
      phone: "9988776604", aadharNo: "456789012345",
      guardianName: "Babu Patel", status: "APPROVED", docs: "INCOMPLETE",
      centerId: center2.id, courseId: c2Courses[0].id, totalFee: 2500, paidFee: 1500, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026005", firstName: "Vikram", lastName: "Singh",
      fatherName: "Govind Singh", motherName: "Pushpa Singh",
      phone: "9988776605", aadharNo: "567890123456",
      guardianName: "Govind Singh", status: "REJECTED", docs: "PENDING",
      centerId: center3.id, courseId: c3Courses[0]?.id || c1Courses[0].id, totalFee: 3500, paidFee: 0, sem: 1,
      rejectionReason: "Incomplete identity documents. Aadhar card copy not legible; original required for verification.",
      rejectedByRole: "MANAGER",
    },
    {
      applicationNo: "AP2026006", firstName: "Meena", lastName: "Devi",
      fatherName: "Raju Devi", motherName: "Savitri Devi",
      phone: "9988776606", email: "meena@example.com",
      aadharNo: "678901234567", apaarId: "APAAR001240",
      guardianName: "Raju Devi", status: "APPROVED", docs: "VERIFIED",
      centerId: center1.id, courseId: c1Courses[1].id, totalFee: 2500, paidFee: 2500, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026007", firstName: "Suresh", lastName: "Yadav",
      fatherName: "Ramji Yadav", motherName: "Kalawati Yadav",
      phone: "9988776607", aadharNo: "789012345678",
      guardianName: "Ramji Yadav", status: "APPROVED", docs: "VERIFIED",
      centerId: center3.id, courseId: c3Courses[1]?.id || c3Courses[0].id, totalFee: 2500, paidFee: 2500, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026008", firstName: "Kavita", lastName: "Mishra",
      fatherName: "Dinesh Mishra", motherName: "Saroj Mishra",
      phone: "9988776608", email: "kavita@example.com",
      aadharNo: "890123456789",
      guardianName: "Dinesh Mishra", status: "PENDING", docs: "PENDING",
      centerId: center1.id, courseId: c1Courses[5]?.id || c1Courses[4].id, totalFee: 12000, paidFee: 0, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026009", firstName: "Deepak", lastName: "Joshi",
      fatherName: "Manohar Joshi", motherName: "Kamini Joshi",
      phone: "9988776609", email: "deepak@example.com",
      aadharNo: "901234567890", apaarId: "APAAR001244", debId: "DEB001244",
      guardianName: "Manohar Joshi", status: "APPROVED", docs: "VERIFIED",
      courseId: univCourse1.id, universityId: univ1.id, totalFee: 25000, paidFee: 25000, sem: 2,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026010", firstName: "Anita", lastName: "Singh",
      fatherName: "Vinod Singh", motherName: "Rekha Singh",
      phone: "9988776610", email: "anita@example.com",
      aadharNo: "012345678901",
      guardianName: "Vinod Singh", status: "APPROVED", docs: "VERIFIED",
      courseId: colCourse1.id, collegeId: col1.id, totalFee: 18000, paidFee: 18000, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026011", firstName: "Rohit", lastName: "Gupta",
      fatherName: "Anil Gupta", motherName: "Manju Gupta",
      phone: "9988776611",
      guardianName: "Anil Gupta", status: "PENDING", docs: "INCOMPLETE",
      centerId: center4.id, courseId: c1Courses[2].id, totalFee: 2500, paidFee: 0, sem: 1,
      rejectionReason: null,
    },
    {
      applicationNo: "AP2026012", firstName: "Pooja", lastName: "Tiwari",
      fatherName: "Shyam Tiwari", motherName: "Nirmala Tiwari",
      phone: "9988776612", email: "pooja@example.com",
      aadharNo: "111222333444", apaarId: "APAAR001248",
      guardianName: "Shyam Tiwari", status: "APPROVED", docs: "VERIFIED",
      centerId: center2.id, courseId: c2Courses[4]?.id || c2Courses[0].id, totalFee: 8000, paidFee: 4000, sem: 1,
      rejectionReason: null,
    },
  ];

  const admissions: { id: string; centerId?: string | null }[] = [];

  for (const s of sampleStudents) {
    const existing = await prisma.studentAdmission.findUnique({ where: { applicationNo: s.applicationNo } });
    if (!existing) {
      const adm = await prisma.studentAdmission.create({
        data: {
          applicationNo: s.applicationNo,
          studentName: `${s.firstName} ${s.lastName}`,
          firstName: s.firstName,
          lastName: s.lastName,
          fatherName: s.fatherName,
          motherName: s.motherName,
          guardianName: s.guardianName,
          phone: s.phone,
          alternatePhone: (s as any).alternatePhone ?? null,
          email: (s as any).email ?? null,
          alternateEmail: (s as any).alternateEmail ?? null,
          aadharNo: (s as any).aadharNo ?? null,
          apaarId: (s as any).apaarId ?? null,
          debId: (s as any).debId ?? null,
          address: "123, Sample Street",
          city: "Lucknow",
          state: "Uttar Pradesh",
          centerId: (s as any).centerId ?? null,
          collegeId: (s as any).collegeId ?? null,
          universityId: (s as any).universityId ?? null,
          courseId: s.courseId,
          status: s.status,
          docsStatus: s.docs,
          totalFee: s.totalFee,
          paidFee: s.paidFee,
          currentSemester: s.sem,
          rejectionReason: s.rejectionReason ?? null,
          rejectedByRole: (s as any).rejectedByRole ?? null,
          rejectedAt: s.status === "REJECTED" ? new Date() : null,
          createdById: manager1.id,
        },
      });
      admissions.push({ id: adm.id, centerId: (s as any).centerId ?? null });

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

      if (s.paidFee > 0) {
        await prisma.feeTransaction.create({
          data: {
            admissionId: adm.id,
            amount: s.paidFee,
            paymentMode: "Cash",
            referenceNo: `REC${s.applicationNo}`,
            semester: 1,
            recordedById: accountant.id,
          },
        });
      }
    } else {
      admissions.push({ id: existing.id, centerId: existing.centerId });
    }
  }

  // ── Coordinator Commissions ───────────────────────────────────────────────────
  // Coord1 → center1 and center3
  const center1Admissions = admissions.filter(a => a.centerId === center1.id).slice(0, 3);
  const center3Admissions = admissions.filter(a => a.centerId === center3.id).slice(0, 2);

  const existingComm = await prisma.coordinatorCommission.count({ where: { coordinatorId: coord1.id } });
  if (existingComm === 0) {
    for (const adm of center1Admissions) {
      await prisma.coordinatorCommission.create({
        data: { coordinatorId: coord1.id, centerId: center1.id, admissionId: adm.id, amount: 500, status: "PAID", note: "Commission for new admission", paidAt: new Date() },
      });
    }
    for (const adm of center3Admissions) {
      await prisma.coordinatorCommission.create({
        data: { coordinatorId: coord1.id, centerId: center3.id, admissionId: adm.id, amount: 500, status: "PENDING", note: "Pending payout" },
      });
    }
  }

  // Coord2 → center2
  const center2Admissions = admissions.filter(a => a.centerId === center2.id).slice(0, 2);
  const existingComm2 = await prisma.coordinatorCommission.count({ where: { coordinatorId: coord2.id } });
  if (existingComm2 === 0) {
    for (const adm of center2Admissions) {
      await prisma.coordinatorCommission.create({
        data: { coordinatorId: coord2.id, centerId: center2.id, admissionId: adm.id, amount: 400, status: "PENDING" },
      });
    }
  }

  // ── Wallet Transactions ───────────────────────────────────────────────────────
  const existingWalletTxns = await prisma.walletTransaction.count();
  if (existingWalletTxns === 0) {
    await prisma.walletTransaction.createMany({
      data: [
        { centerId: center1.id, amount: 20000, type: "RECHARGE", note: "Initial wallet credit" },
        { centerId: center1.id, amount: 5000, type: "DEDUCTION", note: "Fee payment deducted" },
        { centerId: center2.id, amount: 10000, type: "RECHARGE", note: "Monthly recharge" },
        { centerId: center2.id, amount: 1500, type: "DEDUCTION", note: "Service fee" },
        { centerId: center3.id, amount: 25000, type: "RECHARGE", note: "Quarterly recharge" },
        { centerId: center3.id, amount: 3000, type: "DEDUCTION", note: "Processing fee" },
      ],
    });
  }

  // ── Issue Tickets ─────────────────────────────────────────────────────────────
  const issueData = [
    { ticketNo: "IS-1001", centerId: center1.id, title: "Fee mismatch in portal", description: "The fee shown for DCA course is different from what was agreed.", category: "Fee Issue", status: "OPEN" },
    { ticketNo: "IS-1002", centerId: center2.id, title: "Login issue for student portal", description: "Cannot access the student records section after last update.", category: "Technical Issue", status: "IN_PROGRESS" },
    { ticketNo: "IS-1003", centerId: center3.id, title: "Document upload not working", description: "PDF uploads fail with error code 500.", category: "Technical Issue", status: "RESOLVED", resolution: "Server storage expanded, issue resolved." },
    { ticketNo: "IS-1004", centerId: center1.id, title: "Wrong centre code in certificate", description: "Generated certificates show wrong centre code.", category: "Document Issue", status: "OPEN" },
    { ticketNo: "IS-1005", centerId: center4.id, title: "Wallet balance not updating", description: "Recharged wallet but balance not reflected.", category: "Fee Issue", status: "IN_PROGRESS" },
  ];
  for (const issue of issueData) {
    const existing = await prisma.issueTicket.findUnique({ where: { ticketNo: issue.ticketNo } });
    if (!existing) await prisma.issueTicket.create({ data: issue });
  }

  // ── Activity Logs ─────────────────────────────────────────────────────────────
  const existingLogs = await prisma.activityLog.count();
  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        { actorId: admin.id, role: "ADMIN", action: "CREATED_CENTER", entityType: "ComputerCenter", details: "ABC Computer Centre created" },
        { actorId: admin.id, role: "ADMIN", action: "CREATED_CENTER", entityType: "ComputerCenter", details: "XYZ Tech Institute created" },
        { actorId: manager1.id, role: "MANAGER", action: "ADMISSION_CREATED", entityType: "StudentAdmission", details: "AP2026001 - Rahul Sharma admitted to DCA" },
        { actorId: manager1.id, role: "MANAGER", action: "ADMISSION_APPROVED", entityType: "StudentAdmission", details: "AP2026001 approved" },
        { actorId: accountant.id, role: "ACCOUNTANT", action: "FEE_RECORDED", entityType: "FeeTransaction", details: "₹8,000 collected for AP2026001" },
        { actorId: admin.id, role: "ADMIN", action: "WALLET_RECHARGED", entityType: "WalletTransaction", details: "ABC Centre wallet recharged with ₹20,000" },
        { actorId: manager1.id, role: "MANAGER", action: "ADMISSION_REJECTED", entityType: "StudentAdmission", details: "AP2026005 - Vikram Singh rejected: incomplete documents" },
      ],
    });
  }

  console.log("✅ Seeding complete!");
  console.log("\n📋 Demo Login Credentials:");
  console.log("  Admin:        admin@admissionportal.in      / Admin@123");
  console.log("  Manager 1:    manager@admissionportal.in    / Manager@123  → centres: ABC001, PQR003");
  console.log("  Manager 2:    manager2@admissionportal.in   / Manager@123  → centre:  XYZ002");
  console.log("  Accountant:   accountant@admissionportal.in / Accountant@123");
  console.log("  Centre:       abc@computercentre.in         / Center@123");
  console.log("  Coordinator1: coord1@admissionportal.in     / Coord@123    → centres: ABC001, PQR003");
  console.log("  Coordinator2: coord2@admissionportal.in     / Coord@123    → centre:  XYZ002");
  console.log("\n🔐 Admin Secondary PIN (Fee/Transaction Gate): SecurePin@123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
