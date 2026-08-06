export type ParsedRow = Record<string, string>;

export type ParseResult = {
  fileName: string;
  columns: string[];
  rows: ParsedRow[];
  stats: {
    total: number;
    validEmails: number;
    invalidEmails: number;
    duplicateEmails: number;
  };
  invalidIds: Set<number>;
  duplicateIds: Set<number>;
};

const BASE_COLUMNS = ["Name", "Email", "College", "Branch", "Year", "Goals", "Skills"];

const MOCK_ROWS: ParsedRow[] = [
  {
    Name: "Elena Vasquez",
    Email: "elena.vasquez@nitk.edu.in",
    College: "NITK Surathkal",
    Branch: "Computer Science",
    Year: "2026",
    Goals: "Product management role",
    Skills: "React, SQL, Figma",
    City: "Mangalore",
    Phone: "+91 98450 11223",
  },
  {
    Name: "Owen Mitchell",
    Email: "owen.mitchell@vit.ac.in",
    College: "VIT Vellore",
    Branch: "Information Technology",
    Year: "2027",
    Goals: "Backend engineering internship",
    Skills: "Node.js, PostgreSQL",
    City: "Vellore",
    Phone: "+91 90032 44519",
  },
  {
    Name: "Hana Kimura",
    Email: "hana.kimura@iitb.ac.in",
    College: "IIT Bombay",
    Branch: "Electrical Engineering",
    Year: "2025",
    Goals: "Research assistantship",
    Skills: "Python, MATLAB, Signals",
    City: "Mumbai",
    Phone: "+91 99201 87764",
  },
  {
    Name: "Luis Moreno",
    Email: "luis.moreno[at]bits-pilani.ac",
    College: "BITS Pilani",
    Branch: "Mechanical Engineering",
    Year: "2026",
    Goals: "Robotics startup",
    Skills: "SolidWorks, ROS",
    City: "Pilani",
    Phone: "+91 88109 33217",
  },
  {
    Name: "Ruth Adeyemi",
    Email: "ruth.adeyemi@srmist.edu.in",
    College: "SRM Institute",
    Branch: "Data Science",
    Year: "2027",
    Goals: "Analytics graduate program",
    Skills: "Pandas, Tableau, SQL",
    City: "Chennai",
    Phone: "+91 70452 66120",
  },
  {
    Name: "Aarav Sharma",
    Email: "owen.mitchell@vit.ac.in",
    College: "VIT Vellore",
    Branch: "Information Technology",
    Year: "2027",
    Goals: "Cloud engineering",
    Skills: "AWS, Docker",
    City: "Vellore",
    Phone: "+91 90032 44519",
  },
  {
    Name: "Meera Iyer",
    Email: "meera.iyer@annauniv.edu",
    College: "Anna University",
    Branch: "Civil Engineering",
    Year: "2025",
    Goals: "Infrastructure consulting",
    Skills: "AutoCAD, Revit",
    City: "Chennai",
    Phone: "+91 98407 55190",
  },
  {
    Name: "Daniel Okafor",
    Email: "daniel.okafor@",
    College: "Manipal Institute",
    Branch: "Computer Science",
    Year: "2026",
    Goals: "Full-stack developer role",
    Skills: "TypeScript, Next.js",
    City: "Manipal",
    Phone: "+91 91082 44770",
  },
  {
    Name: "Sofia Rossi",
    Email: "sofia.rossi@iiitd.ac.in",
    College: "IIIT Delhi",
    Branch: "Artificial Intelligence",
    Year: "2027",
    Goals: "ML research internship",
    Skills: "PyTorch, NLP",
    City: "New Delhi",
    Phone: "+91 99589 12034",
  },
  {
    Name: "Kabir Nair",
    Email: "kabir.nair@nitt.edu",
    College: "NIT Trichy",
    Branch: "Electronics",
    Year: "2026",
    Goals: "Embedded systems role",
    Skills: "C, VHDL, RTOS",
    City: "Tiruchirappalli",
    Phone: "+91 94441 77812",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function parseMockFile(fileName: string): ParseResult {
  const extras = Array.from(
    new Set(MOCK_ROWS.flatMap((r) => Object.keys(r)).filter((k) => !BASE_COLUMNS.includes(k))),
  );
  const columns = [...BASE_COLUMNS, ...extras];

  const invalidIds = new Set<number>();
  const duplicateIds = new Set<number>();
  const seen = new Set<string>();

  MOCK_ROWS.forEach((row, i) => {
    const email = (row["Email"] ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      invalidIds.add(i);
      return;
    }
    if (seen.has(email)) duplicateIds.add(i);
    else seen.add(email);
  });

  return {
    fileName,
    columns,
    rows: MOCK_ROWS,
    invalidIds,
    duplicateIds,
    stats: {
      total: MOCK_ROWS.length,
      validEmails: MOCK_ROWS.length - invalidIds.size,
      invalidEmails: invalidIds.size,
      duplicateEmails: duplicateIds.size,
    },
  };
}
