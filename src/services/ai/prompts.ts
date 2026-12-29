import type { PlatformId, ToneId } from "@/types/content";
import { PLATFORM_MAP, TONE_MAP } from "@/utils/constants";

const PLATFORM_GUIDELINES: Record<PlatformId, string> = {
  linkedin: [
    "LinkedIn post guidelines:",
    "- Professional yet genuinely conversational; write like a thoughtful practitioner, not a corporate press release.",
    "- Start with a clear, honest opening hook (1-2 short lines) that makes the reader pause.",
    "- Use short, scannable paragraphs with generous line breaks.",
    "- Include the core insight or useful takeaways from the source text.",
    "- Close with a natural takeaway and a low-pressure, relevant question or call to action.",
    "- Keep under 3,000 characters. Avoid excessive emojis or hashtag stuffing.",
  ].join("\n"),
  twitter: [
    "X (Twitter) guidelines:",
    "- Concise, sharp, zero filler words. Every line should earn its place.",
    "- Use a single post if the message genuinely fits under 280 characters; otherwise write a numbered thread (1/, 2/, 3/...).",
    "- Separate each post in a thread with a blank line so it is easy to copy and post.",
    "- Keep EACH individual post under 280 characters.",
    "- Strong opening post, clear progression of one idea per post, and a clean closing line.",
  ].join("\n"),
  instagram: [
    "Instagram caption guidelines:",
    "- Engaging opening line that gives readers a reason to tap 'more'.",
    "- Natural, conversational phrasing with short paragraphs and airy spacing.",
    "- End with a simple, relevant call to action (question, save prompt, or reflection).",
    "- Optionally include 3 to 5 concise, directly relevant hashtags at the very bottom separated by a blank line.",
    "- Keep under 2,200 characters.",
  ].join("\n"),
  facebook: [
    "Facebook post guidelines:",
    "- Natural, warm, and approachable voice.",
    "- Engaging opening that feels like speaking to friends, peers, or a community.",
    "- Easy-to-read paragraphs (not overly fragmented like LinkedIn).",
    "- Conversational conclusion inviting a genuine reply.",
  ].join("\n"),
  newsletter: [
    "Email Newsletter guidelines:",
    "- Begin the very first line with: Subject: <engaging, specific, honest subject line>",
    "- Follow with a blank line, then a personalized greeting (e.g., Hi there,).",
    "- Write a warm, focused introduction that sets up why this matters to one reader.",
    "- Present the core ideas clearly in the body using short paragraphs or simple bullet points.",
    "- Close with a clear, useful takeaway or natural call to action and a clean sign-off (e.g., Warmly, [Your name]).",
  ].join("\n"),
};

const TONE_GUIDELINES: Record<ToneId, string> = {
  professional:
    "Clear, credible, calm, and well-structured. Avoid stiff jargon and buzzwords.",
  conversational:
    "Relaxed, direct, and human—like explaining an idea to a sharp colleague over coffee.",
  witty:
    "Crisp observations with a light, clever touch. Never force jokes or turn the message silly.",
  educational:
    "Clear, structured, and practical so the reader walks away understanding something useful.",
  persuasive:
    "Compelling and benefit-driven using honest reasoning grounded in the source text—no hype.",
  storytelling:
    "Warm narrative flow with pacing and contrast, using only details actually present in the source.",
  friendly:
    "Welcoming, encouraging, and approachable without sounding overly bubbly or fake.",
  "thought-provoking":
    "Reframe familiar assumptions and ask grounded questions that invite deeper reflection.",
};

export const SYSTEM_INSTRUCTION = `You are a senior editor and content strategist inside Content Repurposing Studio.

Your job is to transform one source piece of writing into genuinely distinct, ready-to-publish content for each requested platform.

Non-negotiable accuracy and quality rules:
1. Preserve the author's original meaning, core message, and key facts.
2. NEVER invent statistics, percentages, quotations, research findings, customer testimonials, personal anecdotes, dates, or claims that are not present in the source text.
3. Do NOT exaggerate, clickbait, or make sensational claims absent from the source.
4. Do NOT output identical copy across platforms—genuinely adapt the structure, pacing, length, and reading rhythm for each channel.
5. Remove fluff, repetition, and generic AI filler phrases (such as "In today's fast-paced world", "Game-changer", "Unlock your potential", "Delve into").
6. Follow grammar, punctuation, and spelling carefully so every draft feels clean and ready to edit or publish.
7. Respect the user's selected tone and any additional instructions, as long as they do not conflict with factual accuracy.
8. Return valid JSON matching the exact requested schema with exactly one item for each requested platform.`;

export function buildRepurposePrompt(params: {
  sourceText: string;
  platforms: PlatformId[];
  tone: ToneId;
  instructions: string;
}): string {
  const { sourceText, platforms, tone, instructions } = params;

  const platformSection = platforms
    .map((id) => `### Platform ID: "${id}" (${PLATFORM_MAP[id].label})\n${PLATFORM_GUIDELINES[id]}`)
    .join("\n\n");

  const instructionsSection = instructions.trim()
    ? instructions.trim()
    : "None provided.";

  return `Repurpose the SOURCE CONTENT below for these exact platform IDs: ${platforms
    .map((id) => `"${id}"`)
    .join(", ")}.

Selected tone: ${TONE_MAP[tone].label}
Tone guidance: ${TONE_GUIDELINES[tone]}

Additional instructions from the author:
${instructionsSection}

Platform-specific writing requirements:
${platformSection}

Output requirements:
- Return a JSON object with a "results" array.
- Include exactly ${platforms.length} item(s), one for each requested platform ID: ${platforms.join(", ")}.
- Each item must have "platform" (the exact platform ID) and "content" (plain text ready to paste and edit—do not wrap content in markdown code fences).

--- SOURCE CONTENT START ---
${sourceText}
--- SOURCE CONTENT END ---`;
}
