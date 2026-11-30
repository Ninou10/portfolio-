const {
  Document, Packer, Paragraph, TextRun, AlignmentType,
  BorderStyle, LevelFormat, convertInchesToTwip, ExternalHyperlink
} = require("docx");
const fs = require("fs");

const NAVY = "1F3864";
const GREY = "555555";

function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 90, after: 35 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: NAVY, space: 4 } },
    children: [
      new TextRun({ text: text.toUpperCase(), bold: true, color: NAVY, size: 20, font: "Calibri" }),
    ],
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: "cv-bullets", level: 0 },
    spacing: { after: 14 },
    children: [ new TextRun({ text, size: 19, font: "Calibri" }) ],
  });
}

function entryHeader(left, right) {
  return new Paragraph({
    tabStops: [{ type: "right", position: convertInchesToTwip(6.5) }],
    spacing: { after: 5 },
    children: [
      new TextRun({ text: left, bold: true, size: 20, font: "Calibri" }),
      new TextRun({ text: "\t" + right, size: 19, font: "Calibri", color: GREY }),
    ],
  });
}

function entrySub(text) {
  return new Paragraph({
    spacing: { after: 30 },
    children: [ new TextRun({ text, italics: true, size: 19, font: "Calibri", color: GREY }) ],
  });
}

function skillLine(label, value) {
  return new Paragraph({
    spacing: { after: 14 },
    children: [
      new TextRun({ text: label + ":  ", bold: true, size: 19, font: "Calibri" }),
      new TextRun({ text: value, size: 19, font: "Calibri" }),
    ],
  });
}

function plainPara(text, opts = {}) {
  return new Paragraph({
    spacing: { after: opts.after ?? 60 },
    children: [ new TextRun({ text, size: 19, font: "Calibri", italics: opts.italics || false }) ],
  });
}

const doc = new Document({
  numbering: {
    config: [{
      reference: "cv-bullets",
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: convertInchesToTwip(0.25), hanging: convertInchesToTwip(0.15) } } },
      }],
    }],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 320, bottom: 320, left: 810, right: 810 },
      },
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 30 },
        children: [ new TextRun({ text: "ANIS MENGUELLAT", bold: true, size: 40, color: NAVY, font: "Calibri" }) ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 20 },
        children: [ new TextRun({ text: "AI Engineering & Data Science Student — ENSIA", size: 20, color: GREY, font: "Calibri" }) ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({ text: "anis.menguellat@ensia.edu.dz   |   Tizi-Ouzou / Algiers, Algeria   |   Date of Birth: 01/06/2007", size: 18, font: "Calibri", color: GREY }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [
          new ExternalHyperlink({
            link: "https://linkedin.com/in/anis-menguellat",
            children: [ new TextRun({ text: "linkedin.com/in/anis-menguellat", size: 18, font: "Calibri", color: "1155CC", underline: {} }) ],
          }),
          new TextRun({ text: "   |   ", size: 18, font: "Calibri", color: GREY }),
          new ExternalHyperlink({
            link: "https://github.com/Ninou10",
            children: [ new TextRun({ text: "github.com/Ninou10", size: 18, font: "Calibri", color: "1155CC", underline: {} }) ],
          }),
        ],
      }),

      sectionHeading("Profile"),
      plainPara("3rd-year Artificial Intelligence Engineering & Data Science student at the National School of Artificial Intelligence (ENSIA), Algeria, with a strong interest in machine learning, software development, and problem-solving. Motivated, detail-oriented, and a fast learner, with a genuine drive to explore emerging technologies and apply them to real-world challenges."),

      sectionHeading("Education"),
      entryHeader("National School of Artificial Intelligence (ENSIA) — AI Engineering & Data Science", "Since Sept. 2024"),
      entrySub("3rd-year student, Algiers, Algeria"),
      entryHeader("Lycée Abane Ramdane, Tizi-Ouzou — High School Diploma", "Sept. 2021 – Jun. 2024"),
      entrySub("Grade: 18.00/20"),

      sectionHeading("Projects"),
      entryHeader("AI-Powered Nurse Scheduling System (Group Project)", ""),
      bullet("Built an AI optimization system automating hospital shift planning using Tabu Search, Simulated Annealing, A* Search, and CSP to balance legal rest limits and staff preferences."),
      entryHeader("AI Solver for LinkedIn \u201cQueens\u201d Game", ""),
      bullet("Developed an automated solver in Python using backtracking and constraint propagation to instantly compute valid solutions to LinkedIn's daily Queens puzzle."),
      entryHeader("Driving School (Auto-École) Management Platform (Group Project)", ""),
      bullet("Built a full-stack web portal (HTML, CSS, JavaScript, PHP, MySQL) to digitize driving school administration, student tracking, and exam workflows."),
      entryHeader("Dynamic URL QR Code Generator", ""),
      bullet("Created a client-side web tool that converts URLs and text into high-resolution QR codes instantly, with zero server latency."),
      entryHeader("Automated AI Order & Workflow Agent", ""),
      bullet("Designed an autonomous pipeline (n8n, AI extraction, Google Sheets API, Gmail OAuth2) that parses unstructured customer orders and automates data logging and email confirmations."),

      sectionHeading("Experience & Involvement"),
      entryHeader("Member — ETC Club (Events & Organization Cell, Web Dev)", "Nov 2024 – May 2025"),
      entryHeader("Bitcamp Event Participant — ETC, ENSIA", "Dec 2024"),

      sectionHeading("Technical Skills"),
      skillLine("Languages", "Python, C++ (Algorithms & OOP), Java, C"),
      skillLine("Python Libraries", "NumPy, Pandas, Scikit-learn, Matplotlib, Seaborn, TensorFlow, Keras"),
      skillLine("AI / ML", "Machine Learning / Deep Learning, Data Analysis"),
      skillLine("Web Development", "HTML, CSS, JavaScript, PHP, MySQL"),
      skillLine("Tools", "Linux/Windows File Systems, LaTeX, Microsoft Office, n8n"),

      sectionHeading("Certifications"),
      bullet("Machine Learning/Deep Learning — Coursera certificate"),
      bullet("Introduction to Python — IBM"),
      bullet("Bitcamp Event Certificate — 2024"),

      sectionHeading("Soft Skills"),
      bullet("Time Management"),
      bullet("Decision-Making & Problem-Solving"),
      bullet("Communication"),
      bullet("Critical & Analytical Thinking"),
      bullet("Leadership"),

      sectionHeading("Languages"),
      skillLine("Kabyle", "Native"),
      skillLine("Arabic", "Native"),
      skillLine("French", "Fluent"),
      skillLine("English", "Intermediate"),

    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("./Anis_Menguellat_CV.docx", buf);
  console.log("done");
});