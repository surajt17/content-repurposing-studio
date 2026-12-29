import type { PlatformConfig, PlatformId, ToneConfig, ToneId } from "@/types/content";

export const APP_NAME = "Content Repurposing Studio";
export const APP_TAGLINE = "One piece of content. Multiple possibilities.";

export const MAX_SOURCE_CHARS = 20000;
export const MIN_SOURCE_CHARS = 20;
export const MAX_INSTRUCTIONS_CHARS = 500;
export const MAX_HISTORY_ITEMS = 40;
export const HISTORY_STORAGE_KEY = "crs_history_v1";

export const DEFAULT_PLATFORMS: PlatformId[] = ["linkedin", "twitter", "newsletter"];
export const DEFAULT_TONE: ToneId = "professional";

export const PLATFORMS: PlatformConfig[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    shortLabel: "LinkedIn",
    description: "Opening hook, readable paragraphs, clear takeaway, natural CTA.",
    recommendedCharLimit: 3000,
    limitNote: "3,000 char limit",
  },
  {
    id: "twitter",
    label: "X (Twitter)",
    shortLabel: "X",
    description: "Tight post or numbered thread with zero filler.",
    recommendedCharLimit: 280,
    limitNote: "280 chars / post",
  },
  {
    id: "instagram",
    label: "Instagram",
    shortLabel: "Instagram",
    description: "Engaging opener, short lines, natural CTA, optional hashtags.",
    recommendedCharLimit: 2200,
    limitNote: "2,200 char limit",
  },
  {
    id: "facebook",
    label: "Facebook",
    shortLabel: "Facebook",
    description: "Approachable, conversational post built for easy reading.",
    recommendedCharLimit: 63206,
  },
  {
    id: "newsletter",
    label: "Email Newsletter",
    shortLabel: "Newsletter",
    description: "Subject line, warm intro, structured body, and clear sign-off.",
  },
];

export const PLATFORM_MAP: Record<PlatformId, PlatformConfig> = Object.fromEntries(
  PLATFORMS.map((platform) => [platform.id, platform])
) as Record<PlatformId, PlatformConfig>;

export const TONES: ToneConfig[] = [
  { id: "professional", label: "Professional", description: "Clear, credible, and grounded." },
  { id: "conversational", label: "Conversational", description: "Natural, warm, and direct." },
  { id: "witty", label: "Witty", description: "Sharp and lightly playful without forcing jokes." },
  { id: "educational", label: "Educational", description: "Structured, practical, and easy to learn from." },
  { id: "persuasive", label: "Persuasive", description: "Focused on benefits and clear reasoning." },
  { id: "storytelling", label: "Storytelling", description: "Narrative flow anchored in real details." },
  { id: "friendly", label: "Friendly", description: "Welcoming, supportive, and approachable." },
  { id: "thought-provoking", label: "Thought-provoking", description: "Asks sharp questions and reframes ideas." },
];

export const TONE_MAP: Record<ToneId, ToneConfig> = Object.fromEntries(
  TONES.map((tone) => [tone.id, tone])
) as Record<ToneId, ToneConfig>;

export const SAMPLE_SOURCE_TEXT = `Most small teams treat content like a treadmill: publish a blog post, share it once, then scramble to invent something new for next week.

There is a calmer way to work. One well-researched piece of writing usually contains three to five distinct ideas—a core argument, a practical example, a common mistake, and a clear next step. Instead of starting from a blank page every morning, you can reshape those ideas for the channels where your readers already spend time.

A LinkedIn post works best when it leads with a clear takeaway and leaves room for discussion. An X thread strips away fluff and walks through one idea per post. An email newsletter slows the pace down and speaks directly to one reader.

The goal is never to copy and paste the same paragraph everywhere. It is to keep your message consistent while respecting how people actually read on each platform. Write once with care, then adapt thoughtfully.`;

export const SAMPLE_PREVIEW_RESULTS: Record<PlatformId, string> = {
  linkedin: `Most small teams treat content like a treadmill.

Publish a blog post. Share it once. Scramble to invent something brand new next week.

There is a calmer way to work.

A single thoughtful piece of writing usually holds three to five distinct ideas:
- One core argument
- A practical example
- A common mistake
- A clear next step

Instead of staring at a blank page every morning, reshape what you already wrote for how people read on each channel:

• LinkedIn: lead with the takeaway and invite conversation.
• X: strip out filler and move one idea per post.
• Newsletter: slow down and speak directly to one reader.

The goal isn't to copy and paste the same paragraph everywhere. It's to keep your message intact while respecting the room you're writing in.

How do you currently decide what to repurpose from a long-form piece?`,
  twitter: `1/ Most small teams treat content like a treadmill: publish once, then scramble for a brand-new idea next week.

There's a calmer way to work.

2/ One well-researched piece usually holds 3–5 separate ideas:
- A core argument
- A practical example
- A common mistake
- A clear next step

3/ Instead of starting from scratch daily, adapt the format to how people actually read:
- LinkedIn: clear takeaway + discussion
- X: zero fluff, one idea per post
- Newsletter: slower pace, written for one reader

4/ Repurposing isn't copy-pasting. It's keeping your message consistent while respecting each platform.

Write once with care. Adapt thoughtfully.`,
  instagram: `Stop starting from a blank page every morning.

Most teams publish one blog post, share it once, and immediately panic about what to post next week.

Here is the calmer approach: one strong piece of writing usually holds 3 to 5 standalone ideas — a core point, a mistake to avoid, an example, and a clear next step.

Reshape those ideas for how people actually read on each platform instead of copying and pasting the same block of text everywhere.

Write once with care. Adapt thoughtfully.

Which platform takes you the longest to write for? Tell me below.

#ContentStrategy #ContentMarketing #WritingTips #SmallBusinessMarketing`,
  facebook: `Most small teams feel stuck on a content treadmill—write a blog post, share it once, and immediately start worrying about what comes next week.

It doesn't have to be that exhausting. One thoughtful article usually has three to five separate ideas tucked inside it: a main takeaway, a practical example, a common mistake, and a simple next step.

When you adapt those ideas for each platform instead of just copy-pasting, your message stays consistent and your readers get something that actually fits where they are.

Write once with care, then reshape it thoughtfully. What's the one piece of content you've written recently that deserves a second life?`,
  newsletter: `Subject: A calmer way to publish every week

Hi there,

If your content calendar ever feels like a treadmill—publish a post, share it once, then scramble for a brand-new idea—you're not alone.

Here's a simpler habit: look back at one thoughtful piece you've already written. Most solid articles contain three to five distinct ideas: a core argument, a practical example, a common mistake, and a clear next step.

Instead of starting from a blank page every morning, reshape those pieces to fit how people read on each channel:

- On LinkedIn, lead with the takeaway and leave room for discussion.
- On X, trim the filler and give each idea its own post.
- In email (like this one), slow the pace down and write to one reader.

The goal isn't copy-pasting the same paragraph everywhere. It's keeping your message clear while respecting the platform.

Next time you hit publish, try pulling three separate ideas out of your draft before moving on to the next one.

Warmly,
[Your name]`,
};
