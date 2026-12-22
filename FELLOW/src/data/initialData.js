import { logicUnlockedEvent } from './logicUnlocked';
// Initial Pre-Seeded Knowledge Base for FELLOW — The Mentor You Didn't Have
export const initialData = {
  university: {
    name: "University of London",
    department: "Department of Computer Science",
    program: "BSc Computer Science",
    cohortSize: 114
  },
  currentUser: {
    id: "user-101",
    name: "Hasan Tariq",
    email: "demo.student@bic.edu.pk",
    role: "student", // 'student', 'senior', 'moderator'
    mentorRank: "Level 1: Peer Contributor", // 'Level 1: Peer Contributor', 'Level 2: Module Scholar', 'Level 3: Verified Senior Mentor'
    karma: 142,
    studyMode: "International Programmes",
    campus: "London / Distance",
    year: "Year 1",
    isVerified: true,
    strikes: 0
  },
  logicUnlockedBannerVersion: 1,
  carouselEvents: [
    logicUnlockedEvent,
    {
      id: "evt-1",
      title: "UoL Annual Virtual Hackathon 2026",
      tag: "Hackathon & Prizes",
      date: "Oct 12-14, 2026",
      image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
      description: "Compete with 500+ CS students worldwide! $5,000 in cash prizes & sponsor interviews.",
      linkText: "Register Team"
    },
    {
      id: "evt-2",
      title: "Google DeepMind Guest Speaker & AI Workshop",
      tag: "Keynote Session",
      date: "Sep 20, 2026",
      image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
      description: "Live Q&A with DeepMind researchers on Large Language Models & Agentic AI.",
      linkText: "Save Seat"
    },
    {
      id: "evt-3",
      title: "CM1010 Computational Math Exam Review Circle",
      tag: "Study Circle",
      date: "Sep 10, 2026",
      image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
      description: "Senior mentors solving 3x3 matrix inverses & probability tree past paper questions live.",
      linkText: "Join Circle"
    }
  ],
  notifications: [
    {
      id: "notif-1",
      title: "New Answer on Your Query!",
      message: "Alex Chen (Senior Mentor) answered your 3x3 Matrix Inversion query in CM1010.",
      time: "10 mins ago",
      read: false,
      type: "answer"
    },
    {
      id: "notif-2",
      title: "Exam Date Approaching",
      message: "CM1010 Computational Math Midterm Quiz is in 8 days.",
      time: "2 hours ago",
      read: false,
      type: "deadline"
    },
    {
      id: "notif-3",
      title: "New Past Paper Uploaded",
      message: "CM2005 Algorithms Oct 2025 Past Paper + Solved Notes added to library.",
      time: "1 day ago",
      read: true,
      type: "paper"
    }
  ],
  calendarEvents: [
    { id: "cal-1", title: "CM1010 Midterm Quiz", date: "2026-09-10", type: "exam", module: "CM1010" },
    { id: "cal-2", title: "CM1005 Peer Assignment 1 Due", date: "2026-09-15", type: "assignment", module: "CM1005" },
    { id: "cal-3", title: "CM1015 Web Dev Coursework Submission", date: "2026-09-22", type: "assignment", module: "CM1015" },
    { id: "cal-4", title: "UoL Hackathon Day 1", date: "2026-10-12", type: "event", module: "General" }
  ],
  modules: [
    {
      id: "CM1010",
      code: "CM1010",
      title: "Computational Mathematics",
      level: "Level 4 (Year 1)",
      description: "Linear algebra, matrix arithmetic, vector spaces, calculus, probability, and discrete foundations for computing.",
      activeStudents: 84,
      mentorsCount: 6,
      currentSemester: "Spring 2026",
      guide: {
        author: "Alex Chen (Senior Mentor)",
        updated: "Jan 2026",
        overview: "Computational Math is often the hardest Year 1 module because of fast-paced linear algebra in Weeks 4-8. Don't fall behind on matrix inverses!",
        examStructure: "Final Exam (80%) + Midterm Quiz (20%). Exam focuses heavily on 3x3 Inverse Matrices, Eigenvalues, and Bayes' Theorem.",
        pitfalls: [
          "Confusing row reduction (Gaussian elimination) steps - double check sign changes!",
          "Not practicing matrix multiplication by hand before the timed exam.",
          "Overlooking probability tree diagrams for Bayes theorem problems."
        ],
        recommendedResources: [
          "3Blue1Brown - Essence of Linear Algebra (YouTube series)",
          "UoL Past Papers 2022-2025 Archive"
        ]
      }
    },
    {
      id: "CM1005",
      code: "CM1005",
      title: "Introduction to Programming",
      level: "Level 4 (Year 1)",
      description: "Fundamental programming concepts using JavaScript & p5.js, algorithms, control flow, functions, and interactive graphics.",
      activeStudents: 98,
      mentorsCount: 8,
      currentSemester: "Spring 2026",
      guide: {
        author: "Sarah Jenkins (Senior Mentor)",
        updated: "Feb 2026",
        overview: "Focuses on building problem-solving intuition. You'll work with p5.js graphics for assignments.",
        examStructure: "Peer-Graded Assignment (40%) + Final Written Exam (60%).",
        pitfalls: [
          "Global variable scope bugs in p5.js draw() loop.",
          "Not submitting peer reviews on time for assignment 1."
        ],
        recommendedResources: [
          "The Coding Train p5.js tutorials by Daniel Shiffman",
          "MDN Web Docs JavaScript Guide"
        ]
      }
    },
    {
      id: "CM1015",
      code: "CM1015",
      title: "Web Development",
      level: "Level 4 (Year 1)",
      description: "Client-side and server-side web application development with HTML5, CSS3, JavaScript, Node.js, and MongoDB.",
      activeStudents: 91,
      mentorsCount: 5,
      currentSemester: "Spring 2026",
      guide: {
        author: "Marcus Vance (Senior Rep)",
        updated: "Dec 2025",
        overview: "Great hands-on web project module. Focus on responsive CSS and clean REST endpoints.",
        examStructure: "Coursework Project (50%) + Final Exam (50%).",
        pitfalls: [
          "Hardcoding layout pixels instead of Flexbox/Grid.",
          "Unsanitized user inputs in Node.js endpoints."
        ],
        recommendedResources: [
          "CSS-Tricks Complete Guide to Flexbox & Grid",
          "Node.js Express Official Guides"
        ]
      }
    },
    {
      id: "CM1020",
      code: "CM1020",
      title: "Discrete Mathematics",
      level: "Level 4 (Year 1)",
      description: "Logic, set theory, proof techniques, relations, functions, graph theory, and combinatorics.",
      activeStudents: 76,
      mentorsCount: 4,
      currentSemester: "Spring 2026",
      guide: {
        author: "Elena Rostova (Mentor)",
        updated: "Jan 2026",
        overview: "Mathematical rigor and proof techniques. Truth tables, induction, and graph traversals.",
        examStructure: "Final Exam (100%).",
        pitfalls: [
          "Weak inductive step base cases in mathematical induction proofs.",
          "Mixing up Eulerian vs Hamiltonian graph paths."
        ],
        recommendedResources: [
          "Trevor Bazett Discrete Math Playlist",
          "Rosen Discrete Mathematics Textbook Chapter 1-4"
        ]
      }
    },
    {
      id: "CM2005",
      code: "CM2005",
      title: "Algorithms and Data Structures I",
      level: "Level 5 (Year 2)",
      description: "Data structures (stacks, queues, trees, heaps, hash tables) and algorithm design (sorting, searching, Big-O complexity analysis).",
      activeStudents: 62,
      mentorsCount: 7,
      currentSemester: "Spring 2026",
      guide: {
        author: "Alex Chen (Senior Mentor)",
        updated: "Feb 2026",
        overview: "Crucial module for coding interviews and upper-level CS. Master Big-O notation early!",
        examStructure: "Midterm Quiz (20%) + Final Exam (80%).",
        pitfalls: [
          "Failing to analyze worst-case vs average-case for Quicksort.",
          "Confusing binary search trees with min/max heaps."
        ],
        recommendedResources: [
          "VisuAlgo Data Structure Visualizations",
          "CLRS Introduction to Algorithms"
        ]
      }
    }
  ],
  societies: [
    {
      id: "soc-cs",
      name: "UoL Computer Science Society (CSS)",
      category: "Tech & CS",
      logo: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=120&q=80",
      coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80",
      membersCount: 248,
      president: "Marcus Vance (Year 3 Student)",
      description: "The flagship student organization for computing learners. We host code sprints, hackathons, guest industry speakers from Google & DeepMind, and peer study circles.",
      meetingSchedule: "Thursdays 18:00 UTC (Virtual Discord + On-Campus Room 302)",
      contactEmail: "cs-society@student.london.ac.uk",
      socials: {
        discord: "https://discord.gg/uol-cs",
        whatsapp: "https://chat.whatsapp.com/uol-cs",
        github: "https://github.com/uol-cs-society"
      },
      openPositions: [
        {
          id: "pos-101",
          title: "Executive Board: Frontend Web Lead",
          type: "Recruitment / Executive Seat",
          department: "Technical Team",
          seatsAvailable: 1,
          deadline: "Aug 20, 2026",
          description: "We are hiring a Frontend Web Lead to maintain the UoL CS Society portal, build hackathon landing pages, and lead student web dev workshops.",
          requirements: "Experience with React, Tailwind or CSS modules. Passion for community peer learning!"
        },
        {
          id: "pos-102",
          title: "Annual Hackathon 2026 Technical Mentors",
          type: "Volunteer Role",
          department: "Event Operations",
          seatsAvailable: 4,
          deadline: "Aug 30, 2026",
          description: "Upper-year CS students needed to guide beginner teams during our 48-hour global virtual hackathon.",
          requirements: "Completed Year 1 CS modules or equivalent experience."
        }
      ],
      announcements: [
        {
          id: "ann-201",
          title: "UoL Global Virtual Hackathon 2026 Registration Open!",
          date: "2 days ago",
          author: "Marcus Vance",
          content: "Registration is officially open! $5,000 in prize pools across AI, Web3, and Social Good tracks. Teams of 1-4 permitted."
        }
      ]
    },
    {
      id: "soc-media",
      name: "UoL Media, Film & Creative Tech Guild",
      category: "Media & Creative",
      logo: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=120&q=80",
      coverImage: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=600&q=80",
      membersCount: 165,
      president: "Elena Rostova & Maya Lin",
      description: "Bringing together video creators, digital designers, podcasters, and UI/UX artists across all UoL departments.",
      meetingSchedule: "Tuesdays 17:00 UTC (Media Studio / Zoom)",
      contactEmail: "media-guild@student.london.ac.uk",
      socials: {
        youtube: "https://youtube.com/uol-media",
        instagram: "https://instagram.com/uol_media"
      },
      openPositions: [
        {
          id: "pos-201",
          title: "Lead Podcast Host & Sound Editor",
          type: "Recruitment / Open Seat",
          department: "Audio Production",
          seatsAvailable: 2,
          deadline: "Aug 15, 2026",
          description: "Seeking energetic hosts to interview UoL professors, student founders, and tech alumni.",
          requirements: "Basic audio editing skills."
        }
      ],
      announcements: []
    }
  ],
  posts: [
    {
      id: "post-1",
      moduleId: "CM1010",
      title: "How do you systematically invert a 3x3 matrix without sign errors on Oct 2025 Exam Q3?",
      body: "I keep getting wrong values for the adjugate matrix step on Question 3 of the October 2025 past paper. Specifically, the cofactor matrix signs (+ - + / - + - / + - +) throw me off when calculating minors. Does anyone have a step-by-step formula or checklist to avoid calculation mistakes under exam pressure?",
      author: "Hasan Tariq",
      authorRole: "student",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      createdAt: "2 hours ago",
      semester: "Spring 2026",
      category: "Q&A",
      votes: 18,
      userVoted: 1,
      askSenior: true,
      paperId: "paper-cm1010-2025-oct",
      paperTitle: "CM1010 Oct/Nov 2025 Exam Paper",
      answers: [
        {
          id: "ans-101",
          author: "Alex Chen",
          authorRole: "senior",
          authorBadge: "Senior Mentor (Grade: 88%)",
          authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
          body: "Here is the foolproof 4-step method I used for that exact question during my exam:\n\n1. **Determinant first:** Calculate $|A|$. If $|A| = 0$, stop — it's non-invertible!\n2. **Matrix of Minors:** Calculate $M_{ij}$ for each 2x2 submatrix.\n3. **Cofactor Matrix (Checkerboard):** Apply $\\begin{pmatrix} + & - & + \\\\ - & + & - \\\\ + & - & + \\end{pmatrix}$. Pro tip: Write out the 3x3 grid of signs in pencil at the top of your draft sheet before touching any numbers.\n4. **Transpose to get Adjugate:** Swap rows and columns $(\\text{Cofactor})^T$. Then $A^{-1} = \\frac{1}{|A|} \\text{Adj}(A)$.\n\n**Quick Verification:** Multiply $A \\times A^{-1}$ for the first row element — if you get 1, your arithmetic is 99% correct!",
          createdAt: "1 hour ago",
          votes: 24,
          userVoted: 1,
          isAccepted: true
        },
        {
          id: "ans-102",
          author: "David K.",
          authorRole: "student",
          authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
          body: "Also remember you can use row operations (Gaussian elimination $[A | I] \\rightarrow [I | A^{-1}]$) if you get stuck on cofactors!",
          createdAt: "45 mins ago",
          votes: 6,
          userVoted: 0,
          isAccepted: false
        }
      ]
    },
    {
      id: "post-2",
      moduleId: "CM1005",
      title: "Peer-Graded Assignment 1 Rubric: Do we lose marks if p5.js canvas isn't centered?",
      body: "Reading through the assignment rubric for Intro to Programming. Section 2 asks for responsive canvas resizing. Does `createCanvas(windowWidth, windowHeight)` automatically fulfill this or should we use CSS flexbox centering?",
      author: "Maya Lin",
      authorRole: "student",
      authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
      createdAt: "5 hours ago",
      semester: "Spring 2026",
      category: "Peer Assignment",
      votes: 12,
      userVoted: 0,
      askSenior: false,
      paperId: null,
      answers: [
        {
          id: "ans-201",
          author: "Sarah Jenkins",
          authorRole: "moderator",
          authorBadge: "Module Moderator",
          authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
          body: "The peer grading rubric specifically assesses whether `windowResized()` function is implemented so the canvas adapts when the browser window changes size. Flexbox centering in CSS is extra credit polish, but `windowResized()` inside `sketch.js` is what peers will check in Criterion B!",
          createdAt: "3 hours ago",
          votes: 15,
          userVoted: 1,
          isAccepted: true
        }
      ]
    }
  ],
  chatMessages: {
    CM1010: [
      {
        id: "c-1",
        authorId: "user-103",
        author: "Sarah Jenkins",
        authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
        authorRole: "moderator",
        text: "Welcome to CM1010 Computational Math live group chat! Please keep long problem breakdowns in Queries / Doubts so they don't get lost in scroll history.",
        timestamp: "09:15 AM",
        isPinned: true
      },
      {
        id: "c-2",
        authorId: "user-101",
        author: "Hasan Tariq",
        authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
        authorRole: "student",
        text: "Just posted a detailed breakdown on 3x3 matrix inverse signs in Queries / Doubts! ",
        timestamp: "11:05 AM"
      }
    ],
    GENERAL_LOUNGE: [
      {
        id: "c-7",
        author: "System Bot",
        authorAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80",
        authorRole: "system",
        text: "Common Room Code of Conduct: Respect all peers. Zero tolerance for harassment or toxic behavior.",
        timestamp: "System",
        isPinned: true
      },
      {
        id: "c-8",
        author: "Liam O'Connor",
        authorAvatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80",
        authorRole: "student",
        text: "Anyone attending the UoL Virtual Hackathon next month? ",
        timestamp: "2 hours ago"
      }
    ]
  },
  pastPapers: [
    {
      id: "paper-cm1010-2025-oct",
      moduleId: "CM1010",
      year: "2025",
      session: "October / November",
      title: "CM1010 Computational Mathematics Final Examination & Solved Notes",
      fileSize: "1.4 MB",
      totalQuestions: 5,
      linkedPostsCount: 4,
      rating: 4.9,
      isTopRated: true,
      topics: ["Matrix Inversion", "Eigenvalues", "Bayes Theorem", "Vector Projections"]
    },
    {
      id: "paper-cm1005-2025-oct",
      moduleId: "CM1005",
      year: "2025",
      session: "October / November",
      title: "CM1005 Intro to Programming Written Exam + Solution Key",
      fileSize: "980 KB",
      totalQuestions: 4,
      linkedPostsCount: 3,
      rating: 4.8,
      isTopRated: true,
      topics: ["Loops & Arrays", "Recursion", "p5.js Event Handling"]
    }
  ],
  facultyDirectory: [], // Populated from the actual class timetable during hydration.
  reports: [
    {
      id: "rep-1",
      contentType: "Chat Message",
      targetId: "c-99",
      targetText: "Do you have the exact solution to assignment 2 live quiz? DM me",
      reportedBy: "Sarah Jenkins",
      reason: "Potential Academic Integrity Violation",
      timestamp: "1 hour ago",
      status: "Pending Action",
      reportedUser: "UnverifiedUser_99"
    }
  ],
  bannedWords: ["leak exam", "buy assignment", "cheat", "sell solution", "damn", "idiot"]
};
