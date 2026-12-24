// Personal details used across the site. Change them here, not in components.

export const site = {
  name: "Ryan Tandean",
  role: "Data Scientist & Developer",
  description:
    "Ryan Tandean is a Data Science student at the University of Waterloo who turns messy, real-world data into models and software people use.",
  status: "open to Summer 2027 co-op",
  basedIn: "Markham, ON",
  email: "ryan.tandean194@gmail.com",
  resume: "/RyanTandeanResume.pdf",
  links: {
    github: "https://github.com/RyanTandean",
    linkedin: "https://www.linkedin.com/in/ryantandean/",
  },
  keywords: ["statistical modelling", "simulation", "Python", "TypeScript", "embedded C"],
} as const;

/** Build date, shown as "Last updated". */
export const lastUpdated = new Date().toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Toronto",
});
