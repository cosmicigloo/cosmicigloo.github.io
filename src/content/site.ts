/**
 * CosmicIgloo site configuration.
 *
 * Edit the copy and links here — every page reads from this file.
 * To add projects, use the owner console at /admin/ (no code changes needed).
 */
export const siteConfig = {
  name: "CosmicIgloo",
  username: "cosmicigloo",
  repo: "cosmicigloo.github.io",
  branch: "main",
  url: "https://cosmicigloo.github.io",
  githubUrl: "https://github.com/cosmicigloo",
  repoUrl: "https://github.com/cosmicigloo/cosmicigloo.github.io",
  actionsUrl: "https://github.com/cosmicigloo/cosmicigloo.github.io/actions",
  tokenUrl: "https://github.com/settings/personal-access-tokens/new",
  projectsPath: "src/content/projects.json",
  locale: "en_US",
  title: "CosmicIgloo — Small things I build for the web",
  description:
    "Small tools, experiments, and whatever else I build for the web. Have a look around.",
  tagline: "A warm little igloo in a very big cosmos.",
  heroIntro:
    "Small tools, experiments, and whatever else I build for the web — collected in one place.",
  footerBlurb: "Projects and experiments by @cosmicigloo.",
  about: {
    heading: "A small workshop on the internet.",
    lead: "CosmicIgloo is where I keep the things I build for the web.",
    secondary:
      "Every project gets its own site under cosmicigloo.github.io and a spot in the list here. Some are useful tools, some are experiments, and some are just for fun.",
    story: [
      "CosmicIgloo started with a simple idea: the things I build deserve a proper home, not just a row of links somewhere.",
      "This site is that home. Each project lives at its own address under cosmicigloo.github.io, and they all meet back here in one list.",
      "There's no big roadmap. I make things when an idea sticks, put them online when they're ready, and add them here.",
    ],
    principles: [
      {
        title: "Make it useful",
        description:
          "If it doesn't fix a real annoyance or teach me something, it stays in the notebook.",
      },
      {
        title: "Keep it small",
        description:
          "Little tools that do one thing well, load fast, and don't ask you to sign up for anything.",
      },
      {
        title: "Leave it open",
        description:
          "Most of what's here is public on GitHub, including the code for this very site.",
      },
    ],
    focusAreas: [
      {
        title: "Web experiments",
        description:
          "Small ideas tested in public: odd interfaces, little interactions, things built to see whether they work.",
      },
      {
        title: "Useful tools",
        description:
          "Projects made to fix an everyday annoyance or make a daily task a bit lighter.",
      },
      {
        title: "Just for fun",
        description:
          "Playful odds and ends that exist mostly because they were enjoyable to make.",
      },
    ],
  },
} as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/projects/", label: "Projects" },
  { href: "/about/", label: "About" },
] as const;
