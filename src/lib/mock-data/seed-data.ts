import type { User, Contact, Email } from "@/types/database";

export const MOCK_USER: User = {
  id: "demo-user-001",
  email: "demo@example.com",
  name: "Demo User",
  profile_bio: "I'm a college sophomore building an EdTech startup. I'm passionate about making education more accessible through technology.",
  profile_achievements: [
    "Founded a campus startup",
    "Won university pitch competition",
    "Published research on AI in education",
  ],
  outreach_goals: ["Advice", "Funding", "Partnerships"],
  schools: [
    { name: "Middlebury College", type: "Undergraduate", years: "2024-2028" },
  ],
  locations: [
    { city: "Burlington", state_country: "Vermont", context: "College" },
    { city: "Boston", state_country: "Massachusetts", context: "Hometown" },
  ],
  companies: [
    { name: "MotionTech LLC", role: "Founder", years: "2025-present" },
  ],
  interests: ["AI/ML", "Education", "Rock climbing", "Podcasts"],
  gmail_oauth_token: null,
  plan_tier: "free",
  emails_used_this_month: 2,
  stripe_customer_id: null,
  created_at: new Date().toISOString(),
};

export const MOCK_CONTACTS: Contact[] = [
  {
    id: "contact-001",
    full_name: "Sarah Chen",
    company: "Andreessen Horowitz",
    title: "General Partner",
    email_address: "sarah@a16z.com",
    email_source: "skrapp",
    email_verified: true,
    research_cache: {
      recent_tweets: [
        "Just invested in three edtech companies this quarter. The space is heating up.",
        "The future of learning is personalized. AI makes this possible at scale.",
      ],
      recent_articles: [
        {
          title: "Why EdTech Is the Next Big Thing",
          snippet: "Sarah Chen discusses the $8T education market opportunity",
          date: "2026-03-01",
        },
      ],
      bio_summary: "General Partner at a16z focused on education and enterprise software. Former founder of LearnOS (acquired by Coursera). Stanford MBA.",
    },
    research_updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: "contact-002",
    full_name: "Marcus Johnson",
    company: "EduVentures",
    title: "CEO & Founder",
    email_address: "marcus@eduventures.com",
    email_source: "skrapp",
    email_verified: true,
    research_cache: {
      recent_tweets: [
        "Just shipped our AI tutoring feature. 3x engagement in beta.",
      ],
      podcast_mentions: [
        "Appeared on 'The EdTech Podcast' discussing AI-powered personalized learning",
      ],
      bio_summary: "CEO of EduVentures, building AI-powered tutoring for K-12. Previously at Google Education. Middlebury College alum.",
      warm_connections: [
        { type: "school", detail: "Both attended Middlebury College" },
      ],
    },
    research_updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: "contact-003",
    full_name: "Priya Patel",
    company: "Khan Academy",
    title: "VP of Engineering",
    email_address: "priya@khanacademy.org",
    email_source: "skrapp",
    email_verified: true,
    research_cache: {
      recent_articles: [
        {
          title: "Scaling AI Features at Khan Academy",
          snippet: "Priya shares how Khan Academy integrated LLMs into their tutoring system",
          date: "2026-02-15",
        },
      ],
      bio_summary: "VP Engineering at Khan Academy leading AI initiatives. 15 years in education technology.",
    },
    research_updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: "contact-004",
    full_name: "David Kim",
    company: "Sequoia Capital",
    title: "Partner",
    email_address: null,
    email_source: null,
    email_verified: false,
    research_cache: {
      bio_summary: "Partner at Sequoia focused on consumer and education technology.",
    },
    research_updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: "contact-005",
    full_name: "Lisa Rodriguez",
    company: "Duolingo",
    title: "Chief Product Officer",
    email_address: "lisa.rodriguez@duolingo.com",
    email_source: "skrapp",
    email_verified: true,
    research_cache: {
      recent_tweets: [
        "Gamification isn't a gimmick — it's how humans learn. Our data proves it.",
      ],
      bio_summary: "CPO at Duolingo. Previously led product at Coursera. Boston native.",
      warm_connections: [
        { type: "location", detail: "Both from Boston area" },
      ],
    },
    research_updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
];

export const MOCK_EMAILS: Email[] = [
  {
    id: "email-001",
    user_id: "demo-user-001",
    contact_id: "contact-002",
    subject: "Fellow Middlebury alum building in EdTech",
    body: "Hi Marcus,\n\nI saw your appearance on The EdTech Podcast — your take on AI tutoring resonated with me. I'm a sophomore at Middlebury building an EdTech startup focused on making education more accessible.\n\nWould love to hear how you approached the early days of EduVentures. Happy to keep it to a quick 15-minute call whenever works.\n\nEither way, really cool what you're building.\n\nBest,\nDemo",
    status: "sent",
    sent_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    opened_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    open_count: 3,
    replied_at: null,
    gmail_message_id: "mock-gmail-001",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "email-002",
    user_id: "demo-user-001",
    contact_id: "contact-005",
    subject: "Quick question from a fellow Bostonian",
    body: "Hi Lisa,\n\nI caught your tweet about gamification in learning — couldn't agree more. I'm from the Boston area too and building an EdTech startup at Middlebury.\n\nI'd love to get your perspective on how Duolingo thinks about engagement for younger users. Would a 10-minute chat be possible?\n\nAppreciate your time either way.\n\nBest,\nDemo",
    status: "sent",
    sent_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    opened_at: new Date(Date.now() - 86400000).toISOString(),
    open_count: 1,
    replied_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    gmail_message_id: "mock-gmail-002",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "email-003",
    user_id: "demo-user-001",
    contact_id: "contact-001",
    subject: "Student founder — question about EdTech investing",
    body: "Hi Sarah,\n\nI read your piece on why EdTech is the next big thing — the $8T market opportunity framing was eye-opening. I'm a sophomore at Middlebury building an AI-powered education tool.\n\nWould love to get 15 minutes of your time to hear what you look for in early-stage EdTech companies. Happy to share what we're building too.\n\nThanks for your time,\nDemo",
    status: "draft",
    sent_at: null,
    opened_at: null,
    open_count: 0,
    replied_at: null,
    gmail_message_id: null,
    created_at: new Date().toISOString(),
  },
];
