import type { ChatMessage, DiscoveredPerson } from "@/types/api";
import { v4 as uuid } from "uuid";

export function getMockOnboardingResponse(step: string, userMessage: string): ChatMessage {
  const responses: Record<string, string> = {
    welcome:
      "Hey! I'm here to help you write emails that actually get replies from important people. Before we start, I need to know a bit about you so I can personalize everything. Tell me about yourself in a few sentences — what do you do, what are you working on, what makes you interesting?",
    bio_received:
      "That's great — you've got a solid story to work with. Now, what are you most proud of? Could be a project you built, an award, a time you did something most people wouldn't attempt. These details make your emails stand out.",
    achievements_received:
      "Love it. Those are exactly the kind of details that make busy people want to respond. Now, what's the goal of your outreach? Are you looking for advice, funding, job opportunities, partnerships, or just trying to build your network?",
    goals_received:
      "Got it. Last thing — this is actually the most important part for getting replies. Where are you from? Where have you lived? What schools have you attended? Any companies or organizations you've been part of? These shared connections are what turn cold emails into warm ones.",
    connections_received:
      "Perfect, I've got everything I need. Your profile is set up and ready to go. Now let's find some people to reach out to. Do you have any specific people in mind, or would you like me to suggest people based on your goals?",
  };

  const responseText = responses[step] ?? responses.welcome;

  return {
    id: uuid(),
    role: "assistant",
    content: responseText,
    timestamp: new Date().toISOString(),
  };
}

export const MOCK_DISCOVERED_PEOPLE: DiscoveredPerson[] = [
  {
    name: "Sarah Chen",
    title: "General Partner",
    company: "Andreessen Horowitz",
    description:
      "Leads a16z's education investments. Wrote a widely-shared piece on why EdTech is the next big thing. Former founder of LearnOS (acquired by Coursera).",
    email_status: "found",
    email: "sarah@a16z.com",
    warm_connections: [],
  },
  {
    name: "Marcus Johnson",
    title: "CEO & Founder",
    company: "EduVentures",
    description:
      "Building AI-powered tutoring for K-12. Recently appeared on The EdTech Podcast. Just shipped their AI tutoring feature with 3x engagement in beta.",
    email_status: "found",
    email: "marcus@eduventures.com",
    warm_connections: ["You both attended Middlebury College"],
  },
  {
    name: "Priya Patel",
    title: "VP of Engineering",
    company: "Khan Academy",
    description:
      "Leading Khan Academy's AI integration efforts. Published a detailed technical blog on scaling AI features in education.",
    email_status: "found",
    email: "priya@khanacademy.org",
    warm_connections: [],
  },
  {
    name: "David Kim",
    title: "Partner",
    company: "Sequoia Capital",
    description:
      "Focuses on consumer and education technology at Sequoia. Previously founded two EdTech startups.",
    email_status: "not_found",
    warm_connections: [],
  },
  {
    name: "Lisa Rodriguez",
    title: "Chief Product Officer",
    company: "Duolingo",
    description:
      "Drives product strategy at the world's most popular language learning app. Strong advocate for gamification in education.",
    email_status: "found",
    email: "lisa.rodriguez@duolingo.com",
    warm_connections: ["Both from the Boston area"],
  },
];

export function getMockEmailDraft(
  recipientName: string,
  recipientCompany: string,
  tone: string,
  userName: string,
  warmConnection?: string
): { subject: string; body: string } {
  const casual = {
    subject: `Quick question from a fellow ${warmConnection ? "connection" : "founder"}`,
    body: `Hi ${recipientName.split(" ")[0]},\n\n${
      warmConnection
        ? `${warmConnection} — small world. `
        : ""
    }I saw ${recipientCompany}'s recent work and it caught my attention. I'm ${userName}, building an EdTech startup focused on making education more accessible through AI.\n\nWould love to get 15 minutes of your time to hear your perspective on the space. Happy to work around your schedule.\n\nEither way, appreciate what you're building.\n\n${userName.split(" ")[0]}`,
  };

  const professional = {
    subject: `Introduction — ${userName}, EdTech Founder`,
    body: `Dear ${recipientName.split(" ")[0]},\n\nI hope this message finds you at a good time. My name is ${userName}, and I'm the founder of an EdTech startup focused on AI-powered education tools.\n\n${
      warmConnection ? `I noticed ${warmConnection.toLowerCase()}, which makes this feel less like a cold email. ` : ""
    }I've been following ${recipientCompany}'s trajectory and would welcome the opportunity to discuss the EdTech landscape briefly.\n\nWould a 15-minute call be feasible in the coming weeks?\n\nBest regards,\n${userName}`,
  };

  const bold = {
    subject: `${recipientName.split(" ")[0]} — 2 min read`,
    body: `${recipientName.split(" ")[0]},\n\n${
      warmConnection ? `${warmConnection}. ` : ""
    }I'm building something in EdTech that I think you'd find interesting. ${userName}, college founder, shipping an AI tool that writes personalized outreach emails.\n\n15 minutes. Happy to prove it's worth your time in the first 60 seconds.\n\n${userName.split(" ")[0]}`,
  };

  const humble = {
    subject: `Seeking advice — student founder in EdTech`,
    body: `Hi ${recipientName.split(" ")[0]},\n\n${
      warmConnection ? `${warmConnection} — I feel a bit less nervous reaching out knowing that. ` : ""
    }I'm ${userName}, a college sophomore trying to build something meaningful in EdTech. I've been following your work at ${recipientCompany} and genuinely admire what you've accomplished.\n\nI know your time is valuable, but if you ever have 10 minutes for a student founder who's trying to learn, I'd be incredibly grateful for your perspective.\n\nNo pressure at all — I appreciate what you're doing either way.\n\nWarmly,\n${userName.split(" ")[0]}`,
  };

  const toneMap: Record<string, { subject: string; body: string }> = {
    casual,
    professional,
    bold,
    humble,
    custom: casual,
  };

  return toneMap[tone] ?? casual;
}
