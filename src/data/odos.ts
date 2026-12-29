export interface DiscussionArea {
  index: string;
  title: string;
  summary: string;
  detail: string;
}

export interface ParticipationStep {
  step: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const ODOS_SITE = {
  brand: "ODOS",
  fullTitle: "One Day One Startup",
  tagline: "Every idea has a story.",
  organisation: "Entrepreneurship Development Cell (EDC)",
  institution: "Coimbatore Institute of Technology (CIT)",
  heroSubtitle:
    "Bring your idea. Our hosts will question it, test it, and help you sharpen it in an online interview.",
  defaultRegistrationUrl: "https://hzvmxsrc.formester.com/f/nbKADbu2V",
  interviewFormat: "Individual online interviews via Google Meet",
  eligibility:
    "Open to all students of Coimbatore Institute of Technology, from every department.",
  recordingNotice:
    "By registering, you acknowledge that your interview will be recorded and that content from it may be published.",
} as const;

export const WHAT_WE_LOOK_FOR: string[] = [
  "Innovative ideas that solve real problems",
  "Early-stage concepts or growing ventures",
  "Great stories, big potential",
];

export const WHAT_YOU_GAIN: string[] = [
  "A critical look at your own idea, including its weak points and its opportunities.",
  "A clearer view of your target customers, competitors, and alternatives.",
  "Practical questions on pricing, marketing, risk, and growth.",
  "Ideas for improving and scaling what you have started.",
  "Questions that are constructive, never meant to embarrass you.",
];

export const DISCUSSION_AREAS: DiscussionArea[] = [
  {
    index: "01",
    title: "Problem",
    summary: "The friction point or frustration you noticed on campus or beyond.",
    detail:
      "We explore who experiences this annoyance every day and why existing workarounds are broken.",
  },
  {
    index: "02",
    title: "Customers",
    summary: "The specific group of people whose lives get easier with your idea.",
    detail:
      "Who cares the most right now, and how you find your first 20 early adopters.",
  },
  {
    index: "03",
    title: "Competitors",
    summary: "Alternatives, existing tools, or the habit of doing nothing at all.",
    detail:
      "Why people will switch from their current method to what you are building.",
  },
  {
    index: "04",
    title: "Pricing & Model",
    summary: "How value translates into sustainable economics or revenue.",
    detail:
      "What customers are genuinely willing to pay for, and what makes unit economics work.",
  },
  {
    index: "05",
    title: "Marketing",
    summary: "Organic word-of-mouth and low-cost distribution channels.",
    detail:
      "Creative, zero-budget tactics to get initial traction without paid ads.",
  },
  {
    index: "06",
    title: "Risk",
    summary: "The single biggest reason this idea might stumble or stall.",
    detail:
      "Spotting blind spots early so you can build safeguards before spending time or money.",
  },
  {
    index: "07",
    title: "Growth",
    summary: "Taking a raw campus prototype and scaling it to more users.",
    detail:
      "How to expand beyond college walls and build an enduring project.",
  },
];

export const PARTICIPATION_STEPS: ParticipationStep[] = [
  {
    step: "01",
    title: "Register",
    description:
      "Fill in the registration form with your details and your startup idea.",
  },
  {
    step: "02",
    title: "Selection",
    description:
      "The team reviews every submission. If applications exceed available slots, selection is based on interest, content, and the depth of the idea.",
  },
  {
    step: "03",
    title: "Your Interview",
    description:
      "The hosts prepare questions around your idea and meet you online on Google Meet. No two interviews are the same.",
  },
  {
    step: "04",
    title: "Get Featured",
    description:
      "Your interview may be shared with the community as written articles and posters, and as audio where approved.",
  },
];

export const ODOS_FAQS: FaqItem[] = [
  {
    question: "Who can apply?",
    answer: "Any CIT student, from any department.",
  },
  {
    question: "How are participants chosen?",
    answer:
      "Every submission is reviewed. If there are more applications than slots, the team selects based on interest, content, and the depth of the idea.",
  },
  {
    question: "What will the hosts ask?",
    answer:
      "Questions based on the idea you submit, covering areas such as the problem, customers, competitors, and growth.",
  },
  {
    question: "Will my interview be recorded?",
    answer:
      "Yes. Interviews are recorded and content from them may be published. You acknowledge this when you register.",
  },
];
