export type ProjectLink = { label: string; href: string };

export type Project = {
  name: string;
  paragraphs: string[];
  note?: string;
  stack?: string;
  links: ProjectLink[];
  // S3 key of a walkthrough video, served through CloudFront.
  video?: { key: string; label: string };
};

export const projects: Project[] = [
  {
    name: "Videoconduit",
    paragraphs: [
      "Most online video converters sit behind a paywall, so I built my own. It extracts MP3 audio, converts to 480p, 720p or 1080p, and emails you the download link.",
    ],
    note: "Access is limited to me so I don't rack up a cloud bill.",
    links: [
      { label: "Live site", href: "https://videoconduit.zita.click/" },
      { label: "GitHub", href: "https://github.com/AstroKabutar/videoconduit" },
      { label: "Article", href: "https://medium.com/@shahin.sheikh1337/my-own-video-conversion-application-videoconduit-b6cfa22ab3b0" },
    ],
    video: { key: "src/walkthrough/Videoconduit.mp4", label: "Videoconduit walkthrough" },
  },
  {
    // Placeholder summary from the Kabutar-Stream repo; to be filled in later.
    name: "K Stream",
    paragraphs: [
      "My own media streaming app: upload your audio, video and photos and play them back from anywhere, with playback that picks up where you left off.",
    ],
    note: "Work in progress. More details soon.",
    stack: "Next.js · Amplify · S3 · CloudFront · Cognito · Postgres · Terraform",
    // Repo is private, so no GitHub link yet.
    links: [],
  },
  {
    name: "My Portfolio Website",
    paragraphs: ["Entirely serverless, highly scalable and globally available, thanks to CloudFront."],
    links: [
      { label: "GitHub", href: "https://github.com/AstroKabutar/myportfolio" },
      { label: "Article", href: "https://medium.com/@shahin.sheikh1337/how-i-hosted-my-portfolio-website-2b1b6c09ba3f" },
    ],
  },
  {
    name: "SoloLeveling",
    paragraphs: [
      "A simple task tracker and my very first cloud engineering project. It showed me how messy the groundwork can get, above all through my own bad decisions.",
    ],
    stack: "C++ · Crow · SQL · Docker · Kubernetes",
    links: [
      { label: "GitHub", href: "https://github.com/AstroKabutar/SoloLeveling" },
      { label: "Article", href: "https://dev.to/shahin1337/how-i-deployed-my-first-project-for-my-devops-portfolio-introduction-55h1" },
    ],
  },
];
