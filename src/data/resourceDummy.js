/* ------------------------------------------------------------------
   DUMMY RESOURCES  (src/data/resourceDummy.js)
   Shown ONLY when the API returns nothing for that page.
   When real data is ready, set USE_DUMMY_RESOURCES = false.

   Classification used by getResourceCollection():
     category "PhD Resources"      -> shows on /phd-resources/
     category "Journal Resources"  -> shows on /resources/
------------------------------------------------------------------- */
export const USE_DUMMY_RESOURCES = false; // set true to preview dummy cards

const phd = (id, slug, title, type, specialty, institution, author, summary) => ({
  id: `dummy-phd-${id}`,
  slug,
  title,
  type,
  category: "PhD Resources",
  specialty,
  summary,
  abstract: `${summary} This is sample (dummy) content used to preview the layout of the PhD resource details page. Replace it with a published record from the admin panel.`,
  content:
    "Background\nThis section shows how the full publication details will look on the details page.\n\nMethods\nSample methodology text goes here. It is placeholder content only.\n\nKey findings\nSample findings text goes here. It is placeholder content only.",
  references_text:
    "1. Sample reference one (2024).\n2. Sample reference two (2023).\n3. Sample reference three (2022).",
  author_name: author,
  author_institution: institution,
  author_qualification: "PhD Scholar",
  published_at: "2026-10-15",
  keywords: `${specialty}, research, PhD`,
  dummy: true,
});

const journal = (id, slug, title, type, specialty, institution, author, summary) => ({
  id: `dummy-journal-${id}`,
  slug,
  title,
  type,
  category: "Journal Resources",
  specialty,
  summary,
  abstract: `${summary} This is sample (dummy) content used to preview the layout of the journal article details page. Replace it with a published record from the admin panel.`,
  content:
    "Introduction\nSample introduction text for the journal article.\n\nResults\nSample results text. It is placeholder content only.\n\nConclusion\nSample conclusion text. It is placeholder content only.",
  references_text:
    "1. Sample journal reference one (2025).\n2. Sample journal reference two (2024).",
  author_name: author,
  author_institution: institution,
  author_qualification: "MD, PhD",
  published_at: "2026-09-02",
  keywords: `${specialty}, journal, health`,
  doi: `10.0000/ghs.sample.${id}`,
  dummy: true,
});

export const dummyResources = [
  phd(1, "dummy-phd-digital-health-rural-india", "Digital Health Adoption in Rural India: A Mixed-Methods Study", "Research Article", "Digital Health", "University of Hyderabad", "Ananya Reddy", "Examines how telemedicine and mobile health tools are adopted by primary care workers in rural districts."),
  phd(2, "dummy-phd-antimicrobial-resistance-review", "Antimicrobial Resistance Surveillance: A Review of Global Approaches", "Review Article", "Public Health", "University of Oxford", "Daniel Okafor", "Compares national surveillance systems and highlights gaps in low- and middle-income countries."),
  phd(3, "dummy-phd-maternal-nutrition-systematic", "Maternal Nutrition Interventions and Birth Outcomes: A Systematic Review", "Systematic Review", "Nutrition", "Johns Hopkins University", "Maria Santos", "Synthesises evidence from 42 trials on supplementation and birth-weight outcomes."),
  phd(4, "dummy-phd-mental-health-students", "Mental Health Support Models for University Students", "Research Article", "Mental Health", "University of Melbourne", "Liam Chen", "Evaluates peer-support and counselling models across five campuses."),
  phd(5, "dummy-phd-cardiac-rehab-case", "Home-Based Cardiac Rehabilitation: A Case Report Series", "Case Report", "Cardiology", "AIIMS New Delhi", "Dr. Priya Nair", "Describes outcomes for patients completing remote cardiac rehabilitation programmes."),
  phd(6, "dummy-phd-cancer-screening-guideline", "Community Cancer Screening: Implementation Guideline Summary", "Clinical Guideline", "Oncology", "University of Toronto", "Sara Ahmed", "Summarises practical steps for running community screening drives with limited resources."),
  phd(7, "dummy-phd-climate-health-report", "Climate Change and Heat-Related Illness: Evidence Report", "Report", "Environmental Health", "London School of Hygiene & Tropical Medicine", "Tom Becker", "Reviews heat-related hospital admissions and adaptation strategies for cities."),
  phd(8, "dummy-phd-ai-diagnosis-research", "Artificial Intelligence for Early Diagnosis: Opportunities and Limits", "Research Article", "Digital Health", "National University of Singapore", "Wei Lin", "Discusses accuracy, bias and clinical workflow challenges of AI diagnostic tools."),

  journal(1, "dummy-journal-hypertension-trends", "Global Trends in Hypertension Awareness and Control", "Review Article", "Cardiology", "Global Health Sphere Journal", "Dr. Rahul Mehta", "A review of hypertension awareness, treatment and control rates across regions."),
  journal(2, "dummy-journal-diabetes-prevention", "Lifestyle Programmes for Type 2 Diabetes Prevention", "Research Article", "Endocrinology", "Global Health Sphere Journal", "Dr. Emily Carter", "Reports results from a community lifestyle programme over 24 months."),
  journal(3, "dummy-journal-vaccine-confidence", "Vaccine Confidence in the Digital Age", "Review Article", "Public Health", "Global Health Sphere Journal", "Dr. Aisha Khan", "An editorial on misinformation, trust and communication strategies for vaccination."),
  journal(4, "dummy-journal-childhood-obesity", "Childhood Obesity: School-Based Interventions", "Systematic Review", "Paediatrics", "Global Health Sphere Journal", "Dr. Jonas Weber", "Pooled analysis of school-based nutrition and activity interventions."),
  journal(5, "dummy-journal-telemedicine-outcomes", "Telemedicine Outcomes in Chronic Disease Care", "Research Article", "Digital Health", "Global Health Sphere Journal", "Dr. Sofia Rossi", "Compares outcomes of telemedicine and in-person follow-up for chronic conditions."),
  journal(6, "dummy-journal-womens-health-access", "Access to Women's Health Services in Low-Resource Settings", "Report", "Women's Health", "Global Health Sphere Journal", "Dr. Grace Mwangi", "Describes barriers to antenatal and screening services and possible solutions."),
  journal(7, "dummy-journal-mental-health-commentary", "Integrating Mental Health into Primary Care", "Report", "Mental Health", "Global Health Sphere Journal", "Dr. Arjun Das", "A commentary on training and referral pathways for primary care teams."),
  journal(8, "dummy-journal-precision-oncology", "Precision Oncology: Promise and Practical Barriers", "Review Article", "Oncology", "Global Health Sphere Journal", "Dr. Helen Park", "Reviews genomic testing adoption and cost barriers in cancer care."),
];

export const findDummyResource = (slug) =>
  USE_DUMMY_RESOURCES ? dummyResources.find((r) => String(r.slug) === String(slug)) : undefined;
