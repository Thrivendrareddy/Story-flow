type BookSource = {
  id: string;
  label: string;
  description: string;
};

type OfflineTopicModule = {
  id: string;
  sourceId: string;
  theme: string;
  opening: string;
  tension: string;
  insight: string;
  practice: string;
  connection: string;
  closing: string;
};

const BOOK_SOURCES: BookSource[] = [
  {
    id: "steady-rules",
    label: "Steady Rules",
    description: "Responsibility, truth, self-respect, and supportive relationships.",
  },
  {
    id: "deep-focus",
    label: "Deep Focus",
    description: "Quiet concentration, reduced distraction, and meaningful effort.",
  },
  {
    id: "less-but-better",
    label: "Less but Better",
    description: "Priority, tradeoffs, boundaries, and essential choices.",
  },
  {
    id: "make-time-daily",
    label: "Make Time Daily",
    description: "Daily highlights, energy, reflection, and intentional routines.",
  },
  {
    id: "identity-habits",
    label: "Identity Habits",
    description: "Tiny systems, identity shifts, and environments that support good habits.",
  },
  {
    id: "relentless-resilience",
    label: "Relentless Resilience",
    description: "Mental toughness, honest effort, failure recovery, and earned confidence.",
  },
  {
    id: "dopamine-balance",
    label: "Dopamine Balance",
    description: "Pleasure, pain, restraint, and healthier emotional steadiness.",
  },
  {
    id: "patient-mastery",
    label: "Patient Mastery",
    description: "Apprenticeship, observation, practice, and long-term skill building.",
  },
  {
    id: "calm-confidence",
    label: "Calm Confidence",
    description: "Authenticity, boundaries, self-care, and freedom from performance pressure.",
  },
  {
    id: "solitude-wisdom",
    label: "Solitude Wisdom",
    description: "Healthy aloneness, self-knowledge, and peace without constant noise.",
  },
  {
    id: "letting-go",
    label: "Letting Go",
    description: "Emotional release, reduced overthinking, and freedom from negative spirals.",
  },
  {
    id: "grounded-happiness",
    label: "Grounded Happiness",
    description: "Internal goals, gratitude, confidence, and everyday joy.",
  },
  {
    id: "values-over-image",
    label: "Values Over Image",
    description: "Choosing better values, accepting struggle, and owning responsibility.",
  },
  {
    id: "careful-thinking",
    label: "Careful Thinking",
    description: "Bias awareness, slower judgment, and stronger decision-making.",
  },
  {
    id: "complicated-hearts",
    label: "Complicated Hearts",
    description: "Relationship clarity, honest communication, and emotional boundaries.",
  },
];

const OFFLINE_TOPIC_MODULES: OfflineTopicModule[] = [
  {
    id: "friendship-better-circle",
    sourceId: "steady-rules",
    theme: "friendship",
    opening:
      "Good friendship becomes clear when someone calls you toward your better habits instead of feeding your weakest moods.",
    tension:
      "Some people stay close while quietly encouraging gossip, excuses, or laziness, and that kind of closeness slowly makes life smaller.",
    insight:
      "Real support is not constant agreement; it is honest care that protects your future and helps you respect yourself.",
    practice:
      "Notice who leaves you calmer, clearer, and more willing to act well, then invest more time in those relationships.",
    connection:
      "Healthy friendship also improves communication because trust grows when people can speak kindly and still tell the truth.",
    closing:
      "The right circle does not only keep you company; it helps you keep your direction.",
  },
  {
    id: "loyalty-clear-yes",
    sourceId: "less-but-better",
    theme: "loyalty",
    opening:
      "Loyalty becomes stronger when you decide clearly who and what deserves your full yes.",
    tension:
      "When every request gets the same energy, promises become thin, attention scatters, and people cannot feel where your heart truly stands.",
    insight:
      "Faithfulness grows from clear priorities, because deep commitment needs space, time, and repeated choice.",
    practice:
      "Keep a short list of the people and duties you must protect, and let that list guide your daily decisions.",
    connection:
      "This kind of loyalty builds trust because others can feel the difference between polite words and steady presence.",
    closing:
      "A loyal life is not crowded by everything; it is anchored by what matters most.",
  },
  {
    id: "courage-quiet-posture",
    sourceId: "steady-rules",
    theme: "courage",
    opening:
      "Courage often begins in a quiet physical choice: stand with dignity before the day tries to bend your spirit.",
    tension:
      "Fear grows quickly when the body and mind both start to shrink, and then small problems begin to look larger than they are.",
    insight:
      "A steady posture does not solve everything, but it sends your mind a simple message that you are still ready to face life.",
    practice:
      "Before a hard conversation or a difficult task, breathe once, lift your chest, and enter the moment without apologizing for your presence.",
    connection:
      "That calm bravery helps other people too, because courage spreads when someone shows that fear does not have to lead.",
    closing:
      "Many strong days start with one quiet act of self-respect.",
  },
  {
    id: "emotional-intelligence-reflect",
    sourceId: "make-time-daily",
    theme: "emotional_intelligence",
    opening:
      "Emotional intelligence grows when you stop living on reaction and begin noticing what your mind carries through the day.",
    tension:
      "Without reflection, irritation, tiredness, and disappointment mix together until every feeling sounds louder than it really is.",
    insight:
      "When you name the mood clearly, it loses some of its power and turns from fog into information.",
    practice:
      "Take a short pause in the evening and ask what gave you energy, what drained you, and what emotion kept returning.",
    connection:
      "That habit improves relationships because people who understand themselves usually speak with more patience and listen with less defense.",
    closing:
      "A mature heart is not empty of feeling; it is able to read feeling before acting on it.",
  },
  {
    id: "respect-listen-deeply",
    sourceId: "steady-rules",
    theme: "respect",
    opening:
      "Respect becomes visible when you listen as if another person may carry a piece of truth you still need.",
    tension:
      "Many arguments become ugly not because people lack intelligence, but because they only prepare to answer and never prepare to understand.",
    insight:
      "Listening with humility does not make you weak; it makes you teachable, and teachable people grow faster than proud ones.",
    practice:
      "In your next conversation, slow down long enough to ask one honest question before defending your own view.",
    connection:
      "This changes the tone of families, teams, and friendships because people feel safer when they are treated as worthy of attention.",
    closing:
      "Respect begins with the belief that another voice can matter without threatening your own.",
  },
  {
    id: "communication-precise-words",
    sourceId: "steady-rules",
    theme: "communication",
    opening:
      "Clear communication starts when you stop hiding behind vague language and say what you really mean with care.",
    tension:
      "Confusion multiplies when people speak in half-truths, broad complaints, or soft hints that force others to guess their real need.",
    insight:
      "Precise words reduce avoidable pain because they turn emotion into something honest enough to work with.",
    practice:
      "When a problem appears, describe the specific action, feeling, or request instead of using dramatic and blurry language.",
    connection:
      "People trust clear speakers more, not because they are perfect, but because they are easier to understand and easier to help.",
    closing:
      "Language becomes mature when truth and kindness learn to stand in the same sentence.",
  },
  {
    id: "critical-thinking-tradeoff",
    sourceId: "less-but-better",
    theme: "critical_thinking",
    opening:
      "Critical thinking becomes sharper when you admit that every choice includes a tradeoff.",
    tension:
      "A noisy mind wants everything at once, but that desire makes weak decisions because it refuses to face cost, limit, and consequence.",
    insight:
      "Wise judgment grows when you compare options honestly and accept that choosing one path means releasing another.",
    practice:
      "Before saying yes, ask what you are saying no to in time, energy, attention, or peace.",
    connection:
      "This habit protects you from easy pressure because clear thinkers are harder to manipulate with false urgency.",
    closing:
      "Thought becomes stronger when it is willing to choose, not merely admire every option.",
  },
  {
    id: "family-small-order",
    sourceId: "steady-rules",
    theme: "family",
    opening:
      "Family life becomes warmer when care appears in small repeated actions, not only in rare emotional speeches.",
    tension:
      "Homes feel heavy when everyone waits for someone else to start cleaning, serving, apologizing, or bringing order back.",
    insight:
      "Daily care creates trust because simple duties tell the people near you that their shared life deserves respect.",
    practice:
      "Choose one quiet home habit to protect each day, such as helping without being asked or closing the day in peace.",
    connection:
      "These small acts teach love in a believable form, because responsibility is often the language families understand best.",
    closing:
      "A strong home is usually built by ordinary faithfulness repeated long enough to become culture.",
  },
  {
    id: "leadership-meaningful-depth",
    sourceId: "deep-focus",
    theme: "leadership",
    opening:
      "Leadership becomes credible when people can see that your attention belongs to meaningful work instead of constant performance.",
    tension:
      "A leader who reacts to every interruption trains the whole group to live shallowly, even if the mission sounds important.",
    insight:
      "Focused effort gives leadership weight because it proves that priorities are real and not just spoken slogans.",
    practice:
      "Protect regular blocks of undistracted work on the task that most helps your team, and let others see that discipline.",
    connection:
      "That example improves culture because people feel safer when the person guiding them is not ruled by noise.",
    closing:
      "Leadership matures when attention becomes as consistent as intention.",
  },
  {
    id: "responsibility-order-before-complaint",
    sourceId: "steady-rules",
    theme: "responsibility",
    opening:
      "Responsibility often begins closer than people expect, in the small area of life already placed under their care.",
    tension:
      "It is easy to criticize the world while ignoring the disorder, delay, and unfinished duties sitting inside our own reach.",
    insight:
      "Personal order does not solve every injustice, but it builds the strength and honesty needed to face bigger problems well.",
    practice:
      "Pick one neglected duty today and complete it fully before spending energy blaming everything beyond your control.",
    connection:
      "This practice builds trust because responsible people do not only speak about values; they carry weight in visible ways.",
    closing:
      "A dependable life is shaped by the tasks you stop avoiding.",
  },
  {
    id: "social-awareness-room-for-others",
    sourceId: "less-but-better",
    theme: "social_awareness",
    opening:
      "Social awareness grows when you realize that your preferences are not the only thing happening in a shared space.",
    tension:
      "People become careless when they fill every room with their own speed, volume, plans, and pressure without noticing what others carry.",
    insight:
      "Maturity includes leaving room for other people to breathe, speak, and move at a human pace.",
    practice:
      "In group settings, notice who has not spoken, who seems tired, and whose needs are easy to ignore.",
    connection:
      "That attention creates fairness because communities stay healthy when quiet people are not pushed out by louder ones.",
    closing:
      "Awareness becomes social wisdom when your presence starts making space instead of taking all of it.",
  },
  {
    id: "personal-growth-yesterday",
    sourceId: "steady-rules",
    theme: "personal_growth",
    opening:
      "Personal growth becomes healthier when you compare yourself with yesterday instead of comparing your whole life with someone else's highlight.",
    tension:
      "Constant comparison steals peace because borrowed standards change too quickly and rarely fit your real season of life.",
    insight:
      "Steady progress grows from honest self-measurement, where small improvement counts and failure becomes information instead of identity.",
    practice:
      "Track one habit, one skill, or one conversation pattern, and look for modest improvement rather than dramatic proof.",
    connection:
      "This mindset protects confidence because growth feels possible when the next step is personal, clear, and reachable.",
    closing:
      "A better future is usually built by patient comparison with your former self.",
  },
  {
    id: "kindness-small-mercies",
    sourceId: "steady-rules",
    theme: "kindness",
    opening:
      "Kindness often appears through small mercies that do not solve everything but still make a hard day easier to carry.",
    tension:
      "People sometimes wait to be generous until they can do something impressive, and meanwhile simple chances to care keep passing by.",
    insight:
      "Gentle attention matters because human beings are strengthened by small signs that they have not been forgotten.",
    practice:
      "Offer one quiet kindness today: a patient reply, a slower tone, a helpful gesture, or a few sincere words.",
    connection:
      "These actions improve trust because kindness lowers fear and makes honest communication easier for everyone involved.",
    closing:
      "A soft heart does not always change the whole world, but it can change the climate of one moment.",
  },
  {
    id: "overcoming-difficulty-embrace-boredom",
    sourceId: "deep-focus",
    theme: "overcoming_difficulty",
    opening:
      "Overcoming difficulty sometimes means staying present long enough to feel discomfort without running to distraction.",
    tension:
      "A restless mind wants quick relief, but constant escape weakens endurance and makes ordinary challenges feel harder than they are.",
    insight:
      "Strength grows when you learn that boredom, slowness, and friction do not always signal danger; often they signal training.",
    practice:
      "When work becomes dull or progress feels slow, stay with the task a little longer before reaching for easy stimulation.",
    connection:
      "This habit improves discipline because endurance is built in repeated moments where comfort is available but not obeyed.",
    closing:
      "Many breakthroughs are born in the stretch of time just after you wanted to quit.",
  },
  {
    id: "real-world-wisdom-daily-highlight",
    sourceId: "make-time-daily",
    theme: "real_world_wisdom",
    opening:
      "Real-world wisdom grows when you choose one important point for the day instead of treating every demand like an equal emergency.",
    tension:
      "Without a clear focus, many people stay busy from morning to night and still feel that the day belonged to everyone else.",
    insight:
      "A chosen highlight gives shape to time because it turns intention into a visible target instead of a vague wish.",
    practice:
      "Name one worthwhile result for today and protect time for it before the smaller distractions begin to multiply.",
    connection:
      "This choice improves peace because the mind relaxes when it knows what success actually looks like for the day.",
    closing:
      "Life becomes easier to guide when time follows meaning instead of noise.",
  },
  {
    id: "friendship-clarity-over-drama",
    sourceId: "complicated-hearts",
    theme: "friendship",
    opening:
      "Friendship becomes safer when people stop calling confusion, mixed signals, and emotional guessing a sign of depth.",
    tension:
      "Many close relationships become tiring because no one says what they mean clearly, yet everyone still reacts to silent expectations.",
    insight:
      "Honest friendship is calmer than drama because truth removes the pressure of mind-reading and emotional performance.",
    practice:
      "If a connection feels heavy, ask for clarity with gentle words instead of building a story from fear and assumption.",
    connection:
      "This protects trust because people feel less trapped when they can be real without decoding hidden messages.",
    closing:
      "Strong friendship grows where honesty is normal and confusion is not treated like romance.",
  },
  {
    id: "loyalty-self-respect-boundary",
    sourceId: "calm-confidence",
    theme: "loyalty",
    opening:
      "Loyalty becomes healthier when it includes faithfulness to your values and not only devotion to other people's comfort.",
    tension:
      "Some people call it loyalty when you overextend, stay silent, or abandon your own limits to keep everyone pleased.",
    insight:
      "Real commitment is not self-erasure; it is steady care expressed without betraying your dignity.",
    practice:
      "Before saying yes, ask whether the promise honors both the relationship and the person you are trying to become.",
    connection:
      "That kind of loyalty feels safer because others receive something real instead of resentful sacrifice.",
    closing:
      "The strongest loyalty can stand firm without losing itself.",
  },
  {
    id: "communication-clarify-early",
    sourceId: "complicated-hearts",
    theme: "communication",
    opening:
      "Communication improves when people clarify the small misunderstanding early instead of waiting for silence to become a bigger story.",
    tension:
      "Delay creates emotional fiction, and then simple moments collect extra meaning they were never meant to carry.",
    insight:
      "Many painful conversations become easier when the goal shifts from winning the scene to understanding the reality.",
    practice:
      "Say what you noticed, what you felt, and what you need, then pause long enough to hear the other side without preparing a defense.",
    connection:
      "This pattern lowers tension because clarity gives both people something solid to respond to.",
    closing:
      "Good communication often sounds simple because it refuses to hide behind drama.",
  },
  {
    id: "critical-thinking-slow-judgment",
    sourceId: "careful-thinking",
    theme: "critical_thinking",
    opening:
      "Critical thinking becomes wiser when you notice how quickly the mind loves easy answers, familiar stories, and confident guesses.",
    tension:
      "Fast judgment feels efficient, but it often confuses the first explanation with the most accurate one.",
    insight:
      "Better reasoning begins when you accept that intuition can help, yet still needs checking when the stakes are real.",
    practice:
      "When you feel certain too quickly, ask what facts are missing, what bias might be speaking, and what an outside view would notice.",
    connection:
      "This habit protects relationships and decisions because slower thinking makes less room for unfair assumptions.",
    closing:
      "A thoughtful mind is not the fastest mind; it is the one that knows when to slow down.",
  },
  {
    id: "family-environment-shapes-us",
    sourceId: "identity-habits",
    theme: "family",
    opening:
      "Family culture is often shaped less by speeches and more by the small routines everybody repeats without thinking.",
    tension:
      "A home can want peace and growth, yet still train stress, mess, and distraction if the daily environment points in that direction.",
    insight:
      "People follow what is visible and easy, which means family life improves when the home quietly supports the values it speaks about.",
    practice:
      "Make one helpful behavior easier at home today, such as a shared cleanup rhythm, a phone-free meal, or a calmer evening routine.",
    connection:
      "These structures reduce conflict because good behavior becomes more natural when the setting supports it.",
    closing:
      "A healthy family is often built by better systems before it is built by better speeches.",
  },
  {
    id: "leadership-apprenticeship-patience",
    sourceId: "patient-mastery",
    theme: "leadership",
    opening:
      "Leadership grows deeper when a person accepts the long apprenticeship required before influence becomes stable and useful.",
    tension:
      "Many people want visible authority before they have learned careful observation, patient practice, and the humility to study reality.",
    insight:
      "A strong leader is usually shaped by long seasons of learning, where attention matters more than applause.",
    practice:
      "Watch the work closely, learn the system honestly, and improve one real skill before chasing a larger title.",
    connection:
      "Teams trust leaders more when their confidence sounds earned rather than performed.",
    closing:
      "Leadership becomes durable when it is built on apprenticeship instead of image.",
  },
  {
    id: "responsibility-values-not-image",
    sourceId: "values-over-image",
    theme: "responsibility",
    opening:
      "Responsibility becomes stronger when you stop asking how life looks and start asking whether your values can carry real weight.",
    tension:
      "Image-based living is exhausting because attention goes toward appearance while the harder work of character stays unfinished.",
    insight:
      "A meaningful life is not built by avoiding difficult feelings; it is built by choosing worthwhile problems and owning the work they require.",
    practice:
      "Choose one responsibility that matches your values today, especially if it is boring, humble, or invisible to others.",
    connection:
      "This creates trust because people can sense the difference between performance and actual reliability.",
    closing:
      "Character becomes believable when values continue after the audience disappears.",
  },
  {
    id: "social-awareness-bias-humility",
    sourceId: "careful-thinking",
    theme: "social_awareness",
    opening:
      "Social awareness improves when you remember that your first interpretation of another person's behavior may be incomplete or unfair.",
    tension:
      "The mind explains people too quickly, often turning one moment into a full story about their motives, character, or worth.",
    insight:
      "Humility in judgment makes community safer because it leaves room for context, pressure, and hidden struggle.",
    practice:
      "Before reacting strongly, consider what else might explain the behavior besides selfishness, disrespect, or bad intent.",
    connection:
      "That pause changes group life because people feel less attacked and more understood.",
    closing:
      "Awareness becomes social maturity when certainty learns to wait for context.",
  },
  {
    id: "personal-growth-identity-votes",
    sourceId: "identity-habits",
    theme: "personal_growth",
    opening:
      "Personal growth becomes more stable when you stop chasing big moods and start building small actions that vote for the person you want to be.",
    tension:
      "Many people depend on motivation alone, and then they feel broken when progress disappears on ordinary, tired, or stressful days.",
    insight:
      "Change lasts longer when identity leads behavior, because habits become easier to repeat when they match who you believe you are becoming.",
    practice:
      "Choose one very small action that fits your future self, then repeat it until it feels normal rather than exciting.",
    connection:
      "This reduces shame because growth no longer depends on dramatic transformation to feel real.",
    closing:
      "A new life is often built from tiny proof repeated long enough to become identity.",
  },
  {
    id: "kindness-happiness-attention",
    sourceId: "grounded-happiness",
    theme: "kindness",
    opening:
      "Kindness becomes easier to offer when happiness is no longer treated like something you must earn from perfect results.",
    tension:
      "People become colder when they live in constant shortage, chasing approval, success, or control before allowing themselves to feel whole.",
    insight:
      "A calmer inner life creates room for generosity because content people do not need every moment to prove their worth.",
    practice:
      "Start the day with one grounding act of gratitude, then let that steadiness shape the tone of how you respond to others.",
    connection:
      "Kindness grows in practical ways when peace is built inside instead of searched for in every outside outcome.",
    closing:
      "A grateful heart often becomes a gentler presence.",
  },
  {
    id: "overcoming-difficulty-earn-the-mind",
    sourceId: "relentless-resilience",
    theme: "overcoming_difficulty",
    opening:
      "Overcoming difficulty often begins when you stop negotiating with pain and start treating honest effort as part of the path.",
    tension:
      "A weak day becomes weaker when the mind uses discomfort as proof that the task is wrong, unfair, or impossible.",
    insight:
      "Endurance grows when you face the truth about your current limit without confusing that limit with your final identity.",
    practice:
      "When the task feels heavy, complete one more clean step with full attention before deciding what to do next.",
    connection:
      "This builds confidence because the mind starts trusting action more than fear.",
    closing:
      "Strength is often earned in the moment after comfort stops being the leader.",
  },
  {
    id: "real-world-wisdom-pleasure-balance",
    sourceId: "dopamine-balance",
    theme: "real_world_wisdom",
    opening:
      "Real-world wisdom includes knowing that endless stimulation can quietly empty your energy, patience, and ability to enjoy ordinary life.",
    tension:
      "When pleasure is constant and immediate, the nervous system loses balance, and even simple work or quiet rest starts to feel dull.",
    insight:
      "A healthier life needs rhythm, where restraint and recovery protect your ability to feel meaning in normal moments.",
    practice:
      "Create small spaces without constant digital reward so your attention can reset and your mind can feel depth again.",
    connection:
      "This affects relationships too, because overstimulated people often bring restlessness into every conversation and decision.",
    closing:
      "Wisdom is not only knowing what feels good; it is knowing what keeps the whole person balanced.",
  },
  {
    id: "emotional-intelligence-let-go-cleanly",
    sourceId: "letting-go",
    theme: "emotional_intelligence",
    opening:
      "Emotional intelligence deepens when you learn that not every thought, memory, or regret deserves a permanent place in your attention.",
    tension:
      "Overthinking keeps old pain active by replaying it so often that the mind mistakes repetition for responsibility.",
    insight:
      "Letting go is not denial; it is the decision to stop feeding what no longer helps you heal, act well, or move forward.",
    practice:
      "Notice one thought spiral, name it honestly, and redirect your attention toward a present action you can actually complete.",
    connection:
      "This brings peace into relationships because a less tangled mind speaks with more patience and less hidden pressure.",
    closing:
      "Freedom often begins when attention stops serving what the heart has already outgrown.",
  },
  {
    id: "respect-authenticity-over-performance",
    sourceId: "calm-confidence",
    theme: "respect",
    opening:
      "Respect grows stronger when you stop performing a version of yourself that wins approval but quietly loses inner peace.",
    tension:
      "People pleasing can look polite on the outside while building resentment, exhaustion, and disconnection on the inside.",
    insight:
      "Authentic respect includes honesty about your limits, because false agreement is not the same as mature care.",
    practice:
      "Say one truthful boundary with a calm voice and no extra apology, then let kindness stay in the tone instead of in self-betrayal.",
    connection:
      "Others usually feel more secure with clear honesty than with confusing niceness that later turns into stress.",
    closing:
      "Respect becomes real when dignity and kindness stand together.",
  },
  {
    id: "courage-solitude-stand-alone",
    sourceId: "solitude-wisdom",
    theme: "courage",
    opening:
      "Courage also appears in the ability to stand alone for a while without treating solitude like failure.",
    tension:
      "People often stay inside the wrong noise because being alone feels unfamiliar, even when that noise is draining their clarity.",
    insight:
      "Healthy solitude teaches you that worth does not disappear when attention, applause, or constant company disappear.",
    practice:
      "Protect a short period of quiet without distraction and notice what your mind sounds like when it is not trying to impress anyone.",
    connection:
      "This inner stability makes relationships cleaner because connection becomes a choice rather than a desperate need.",
    closing:
      "The courage to be alone for a while can save you from many crowded mistakes.",
  },
];

const OPENING_EXTRAS = [
  "The beginning looks small, but it changes the tone of the whole day.",
  "Quiet inner change often starts before anyone else can see it.",
  "Simple decisions like this slowly rebuild confidence from the inside.",
  "That first shift is gentle, yet it can redirect a whole week.",
];

const OPENING_SUPPORT = [
  "Private decisions like this often shape the public quality of the hours ahead.",
  "What starts inside the mind soon becomes visible in the rhythm of the day.",
  "The heart usually changes direction before the schedule does.",
  "This is why small beginnings deserve real respect.",
];

const TENSION_EXTRAS = [
  "What feels normal can still quietly damage peace, clarity, and trust.",
  "When this pattern repeats, energy leaks away long before the day ends.",
  "The cost is easy to miss because it arrives as slow confusion, not sudden disaster.",
  "Left alone, this habit makes small problems heavier than they need to be.",
];

const TENSION_SUPPORT = [
  "The damage is gradual, which is why many people excuse it for too long.",
  "Because the pain comes slowly, it often hides behind a busy routine.",
  "People usually notice the pressure only after patience and joy have already dropped.",
  "By the time the problem feels obvious, the pattern has often been rehearsed many times.",
];

const INSIGHT_EXTRAS = [
  "Clarity usually arrives when you stop pretending that confusion is harmless.",
  "This is where discipline becomes a kind form of self-respect.",
  "What changes the future is often a better pattern, not a louder promise.",
  "The goal is not perfection, but a life that becomes easier to trust.",
];

const INSIGHT_SUPPORT = [
  "Once the pattern is seen clearly, better choices become easier to repeat.",
  "Naming the lesson correctly makes change feel more possible and less dramatic.",
  "A simple truth, seen at the right time, can remove a great deal of waste.",
  "Real wisdom feels practical because it tells you what to do next.",
];

const PRACTICE_EXTRAS = [
  "Repeat it often enough and the mind begins to prefer steadiness over chaos.",
  "Small consistent action teaches the heart more than rare intense effort.",
  "Done daily, one quiet habit can carry more power than a burst of motivation.",
  "Consistency turns this from a nice idea into a believable way of living.",
];

const PRACTICE_SUPPORT = [
  "The action stays simple on purpose, because simple actions survive real life.",
  "A practice like this works because it can be repeated even on imperfect days.",
  "The point is not to impress yourself once, but to support yourself often.",
  "Daily structure matters because stress is lower when the next step is obvious.",
];

const CONNECTION_EXTRAS = [
  "People feel the difference when your inner life becomes less rushed and more intentional.",
  "This matters in real relationships because other people live inside the tone you create.",
  "Mature character always touches community, even when the first battle feels private.",
  "Private discipline becomes public peace when it shapes the way you treat others.",
];

const CONNECTION_SUPPORT = [
  "Inner order always leaks outward into voice, patience, and the feeling others carry after meeting you.",
  "That is why personal habits are never only personal for very long.",
  "The way you manage yourself becomes part of the atmosphere others must live inside.",
  "Character becomes easier to trust when it produces calm for the people nearby.",
];

const CLOSING_EXTRAS = [
  "That is how ordinary days start becoming meaningful.",
  "In time, these small choices build a life with more calm and weight.",
  "Little by little, this is how maturity becomes visible.",
  "Over months, the result is a steadier and more human way to live.",
];

const CLOSING_SUPPORT = [
  "Days become steadier when wisdom is practiced before emotion changes its mind.",
  "Meaning usually grows where repeated choices begin to agree with your values.",
  "This is how a person builds a life that feels less scattered and more whole.",
  "The future is shaped quietly when good patterns are protected long enough to mature.",
];

function hashSeed(seed: string): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function pickOne<T>(items: T[], seed: string): T {
  return items[hashSeed(seed) % items.length] ?? items[0];
}

function normalizeTheme(theme: string): string {
  return theme.trim().toLowerCase().replace(/\s+/g, "_");
}

function buildParagraph(sentence: string, extras: string[], support: string[], seed: string): string {
  return `${sentence} ${pickOne(extras, `${seed}:extra`)} ${pickOne(support, `${seed}:support`)}`
    .replace(/\s+/g, " ")
    .trim();
}

function getModulePool(theme: string): OfflineTopicModule[] {
  const normalized = normalizeTheme(theme);
  const themed = OFFLINE_TOPIC_MODULES.filter((topicModule) => normalizeTheme(topicModule.theme) === normalized);
  return themed.length ? themed : OFFLINE_TOPIC_MODULES;
}

export function getOfflineBookSources(): BookSource[] {
  return BOOK_SOURCES;
}

export function generateOfflineBookParagraphs(theme: string, count: number, seed: string): string[] {
  const safeCount = Math.max(1, Math.min(12, count));
  const modulePool = getModulePool(theme);
  const topicModule = pickOne(modulePool, `${seed}:${normalizeTheme(theme)}:module`);
  const source = BOOK_SOURCES.find((item) => item.id === topicModule.sourceId);
  const sourceSeed = source?.label ?? topicModule.sourceId;

  const stages = [
    buildParagraph(topicModule.opening, OPENING_EXTRAS, OPENING_SUPPORT, `${seed}:${sourceSeed}:opening`),
    buildParagraph(topicModule.tension, TENSION_EXTRAS, TENSION_SUPPORT, `${seed}:${sourceSeed}:tension`),
    buildParagraph(topicModule.insight, INSIGHT_EXTRAS, INSIGHT_SUPPORT, `${seed}:${sourceSeed}:insight`),
    buildParagraph(topicModule.practice, PRACTICE_EXTRAS, PRACTICE_SUPPORT, `${seed}:${sourceSeed}:practice`),
    buildParagraph(
      topicModule.connection,
      CONNECTION_EXTRAS,
      CONNECTION_SUPPORT,
      `${seed}:${sourceSeed}:connection`,
    ),
    buildParagraph(topicModule.closing, CLOSING_EXTRAS, CLOSING_SUPPORT, `${seed}:${sourceSeed}:closing`),
  ];

  if (safeCount <= stages.length) {
    return stages.slice(0, safeCount);
  }

  const extended: string[] = [];
  for (let index = 0; index < safeCount; index += 1) {
    const base = stages[index % stages.length];
    const cycle = Math.floor(index / stages.length) + 1;
    const addOn = pickOne(CLOSING_EXTRAS, `${seed}:${sourceSeed}:extended:${index}`);
    extended.push(index < stages.length ? base : `${base} Cycle ${cycle} keeps the same lesson alive in action.`.replace(/\s+/g, " "));
    if (index >= stages.length && addOn) {
      extended[index] = `${extended[index]} ${addOn}`.replace(/\s+/g, " ");
    }
  }

  return extended;
}
