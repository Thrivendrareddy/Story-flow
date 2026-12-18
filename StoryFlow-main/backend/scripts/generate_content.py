from __future__ import annotations

import json
import random
import re
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "data" / "learning_content.json"
TARGET_COUNT = 240

THEMES = [
    "friendship",
    "loyalty",
    "courage",
    "emotional_intelligence",
    "respect",
    "communication",
    "critical_thinking",
    "family",
    "leadership",
    "responsibility",
    "social_awareness",
    "personal_growth",
    "kindness",
    "overcoming_difficulty",
    "real_world_wisdom",
]

CHARACTERS = [
    "a quiet student",
    "a young player",
    "a careful sister",
    "a brave brother",
    "a new teammate",
    "a small group leader",
    "a shy friend",
    "a focused learner",
    "a tired worker",
    "a gentle captain",
]

CHALLENGES = [
    "a hard day",
    "a noisy argument",
    "a sudden failure",
    "a lonely morning",
    "a big mistake",
    "an unfair comment",
    "a tense meeting",
    "a heavy doubt",
    "a confusing choice",
    "a late setback",
]

ACTIONS = {
    "friendship": [
        "stand by a friend",
        "share honest words",
        "listen before speaking",
        "walk with someone in silence",
    ],
    "loyalty": [
        "keep a promise",
        "protect the team",
        "support a friend in public",
        "stay true to shared goals",
    ],
    "courage": [
        "take one brave step",
        "face fear with steady breath",
        "speak truth with respect",
        "try again after falling",
    ],
    "emotional_intelligence": [
        "name the feeling first",
        "pause before reacting",
        "notice another person’s pain",
        "answer with calm words",
    ],
    "respect": [
        "honor different opinions",
        "speak with patience",
        "give space to others",
        "treat every person fairly",
    ],
    "communication": [
        "use simple clear language",
        "ask kind questions",
        "check if others understood",
        "explain ideas step by step",
    ],
    "critical_thinking": [
        "question quick assumptions",
        "look for better evidence",
        "compare two possible paths",
        "test ideas before judging",
    ],
    "family": [
        "help at home without being asked",
        "forgive an old misunderstanding",
        "show care through small acts",
        "speak gratitude at dinner",
    ],
    "leadership": [
        "guide others with humility",
        "take responsibility in public",
        "lift weaker voices",
        "serve the team first",
    ],
    "responsibility": [
        "finish the task on time",
        "admit a mistake quickly",
        "plan tomorrow with care",
        "keep daily discipline",
    ],
    "social_awareness": [
        "notice who feels left out",
        "share chances fairly",
        "offer help in the right moment",
        "respect community rules",
    ],
    "personal_growth": [
        "improve one habit today",
        "learn from feedback",
        "practice with patience",
        "measure progress honestly",
    ],
    "kindness": [
        "choose gentle words",
        "help without waiting for praise",
        "show mercy in conflict",
        "give time to someone hurting",
    ],
    "overcoming_difficulty": [
        "carry pain without giving up",
        "break a huge task into steps",
        "rest and return stronger",
        "learn through struggle",
    ],
    "real_world_wisdom": [
        "balance dreams with action",
        "save energy for what matters",
        "accept what cannot be controlled",
        "make choices with long vision",
    ],
}

SUPPORT_LINES = [
    "A close friend listened first, and tension became lighter.",
    "The team stayed patient, so small effort turned into real progress.",
    "They breathed slowly, and clear thinking returned to the room.",
    "Warm advice from home gave strength for the next step.",
    "Kind words opened trust, and the group moved forward together.",
    "One honest talk removed fear and built stronger respect.",
]

LESSON_LINES = {
    "friendship": [
        "True friendship grows when actions stay kind in difficult moments.",
        "A real friend protects your dignity, not only your comfort.",
    ],
    "loyalty": [
        "Loyal hearts stay steady when pressure tries to divide people.",
        "Loyalty means standing firm even when applause is absent.",
    ],
    "courage": [
        "Courage starts small, but it changes the whole direction of life.",
        "Bravery is not noise; it is calm movement through fear.",
    ],
    "emotional_intelligence": [
        "Emotional strength begins when you understand feelings before acting.",
        "Calm empathy can solve fights that force can never heal.",
    ],
    "respect": [
        "Respect creates safe spaces where every person can grow.",
        "Mature respect listens deeply, even when opinions clash.",
    ],
    "communication": [
        "Clear communication saves relationships from avoidable pain.",
        "Mature speech is simple, honest, and gentle.",
    ],
    "critical_thinking": [
        "Strong minds verify facts before making loud conclusions.",
        "Critical thinking protects you from easy but harmful beliefs.",
    ],
    "family": [
        "Family strength is built by daily care, not grand speeches.",
        "At home, small acts of respect can heal old silence.",
    ],
    "leadership": [
        "Great leaders guide with service, not pride.",
        "Leadership matures when you carry both pressure and compassion.",
    ],
    "responsibility": [
        "Responsibility turns goals into real and trusted results.",
        "Owning your choices builds inner confidence every day.",
    ],
    "social_awareness": [
        "Social awareness helps communities stay fair and human.",
        "Seeing others clearly is the start of wise action.",
    ],
    "personal_growth": [
        "Personal growth is slow, but daily effort always leaves a mark.",
        "Growth becomes visible when discipline meets reflection.",
    ],
    "kindness": [
        "Kindness is powerful because it changes both hearts at once.",
        "Gentle behavior often wins where anger fails.",
    ],
    "overcoming_difficulty": [
        "Hard seasons train the mind to endure with hope.",
        "Difficulty can become a teacher when you stay present.",
    ],
    "real_world_wisdom": [
        "Real wisdom balances emotion, logic, and timing.",
        "Wise choices often look small today but strong tomorrow.",
    ],
}


WORD_RE = re.compile(r"[A-Za-z']+")


def word_count(text: str) -> int:
    return len(WORD_RE.findall(text))


def sentence_count(text: str) -> int:
    return len([p for p in re.split(r"[.!?]", text) if p.strip()])


def generate_paragraph(theme: str, rng: random.Random) -> str:
    actor = rng.choice(CHARACTERS)
    challenge = rng.choice(CHALLENGES)
    action = rng.choice(ACTIONS[theme])
    support = rng.choice(SUPPORT_LINES)
    lesson = rng.choice(LESSON_LINES[theme])

    line1 = f"During {challenge}, {actor} decided to {action}."
    line2 = support
    line3 = lesson
    return f"{line1} {line2} {line3}"


def build_dataset() -> list[dict]:
    rng = random.Random(20260311)
    rows: list[dict] = []
    seen: set[str] = set()

    while len(rows) < TARGET_COUNT:
        theme = THEMES[len(rows) % len(THEMES)]
        paragraph = generate_paragraph(theme, rng)
        wc = word_count(paragraph)
        sc = sentence_count(paragraph)

        if paragraph in seen:
            continue
        if not (20 <= wc <= 40):
            continue
        if not (2 <= sc <= 4):
            continue

        seen.add(paragraph)
        rows.append(
            {
                "content_id": len(rows) + 1,
                "theme": theme,
                "paragraph_text": paragraph,
                "difficulty_level": "A2-B1",
            }
        )

    return rows


def main() -> None:
    rows = build_dataset()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    print(f"Generated {len(rows)} paragraphs at {OUTPUT}")


if __name__ == "__main__":
    main()
