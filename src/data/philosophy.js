// 20-question philosophical classifier
// Q1-10: Situational scenarios (4 choices per question mapping to a system)
// Q11-20: Agreement-style statements (rate 1-5, assigned to a system)
// Systems: Buddhist, CBT, Kantian, Jungian, Freudian, Hegelian, Lacanian, Nietzschean, Deleuzian

// Each question scores one primary system. Final tally = your profile.
export const SYSTEMS = [
  { id: 'buddhist', label: 'Buddhist', color: '#f59e0b', description: 'Theravāda Buddhist psychology — 52 mental factors, mindfulness, non-self, liberation through insight.' },
  { id: 'cbt', label: 'CBT', color: '#10b981', description: 'Cognitive Behavioral Therapy — identifying cognitive distortions and replacing them with balanced, evidence-based thinking.' },
  { id: 'kantian', label: 'Kantian', color: '#6366f1', description: 'Kantian ethics — the categorical imperative, autonomy, duty, and the limits of pure reason.' },
  { id: 'jungian', label: 'Jungian', color: '#ec4899', description: 'Jungian analytic psychology — shadow integration, individuation, archetypes, and the collective unconscious.' },
  { id: 'freudian', label: 'Freudian', color: '#8b5cf6', description: 'Freudian psychoanalysis — repression, defense mechanisms, the unconscious, drives, and the tripartite psyche.' },
  { id: 'hegelian', label: 'Hegelian', color: '#14b8a6', description: 'Hegelian dialectics — speculative reason, sublation (Aufhebung), Spirit (Geist), and the unity of opposites.' },
  { id: 'lacanian', label: 'Lacanian', color: '#f97316', description: 'Lacanian psychoanalysis — the split subject, the symbolic order, objet petit a, and desire structured by lack.' },
  { id: 'nietzschean', label: 'Nietzschean', color: '#ef4444', description: 'Nietzschean philosophy — will to power, self-overcoming, revaluation of values, and the rejection of slave morality.' },
  { id: 'deleuzian', label: 'Deleuzian', color: '#a3e635', description: 'Deleuze-Guattari — rhizomatic thought, deterritorialization, lines of flight, and nomadic becoming.' },
];

// Situational questions — pick the response that feels most true
export const SITUATIONAL_QUESTIONS = [
  {
    id: 'sq1',
    question: 'You make a serious mistake at work. Your first instinct is to:',
    answers: [
      { text: 'Observe the feeling of shame without grasping at it — it will pass like any mental state.', system: 'buddhist' },
      { text: 'Write down the unhelpful thoughts it triggered and look for cognitive distortions in them.', system: 'cbt' },
      { text: 'Ask whether your action would have been right even if everyone did it; if not, commit to doing better.', system: 'kantian' },
      { text: 'Notice what part of your shadow the mistake activated — what does it show you about yourself?', system: 'jungian' },
      { text: 'Trace the mistake back to a deeper pattern — what unconscious wish or conflict drove it?', system: 'freudian' },
      { text: 'See it as a necessary negation in your development — the contradiction that will move you forward.', system: 'hegelian' },
      { text: 'Recognize that the mistake is the speaking of a truth the ego did not want to admit.', system: 'lacanian' },
      { text: 'Use it as fuel for self-overcoming — not guilt, but a challenge to grow stronger.', system: 'nietzschean' },
      { text: 'Let it deterritorialize your habits — break old patterns and follow an unexpected line of flight.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq2',
    question: 'A friend betrays your trust. The most honest account of your reaction is:',
    answers: [
      { text: 'I feel hatred (dosa) arise, but I try to see it as an impermanent mental state and cultivate compassion.', system: 'buddhist' },
      { text: 'I notice I\'m catastrophizing and mind-reading; I try to check my assumptions with evidence.', system: 'cbt' },
      { text: 'I feel hurt, but I ask whether I have treated them always as an end, and whether they have a duty to honesty.', system: 'kantian' },
      { text: 'I wonder what in me chose this person — what projection or complex drew me to them.', system: 'jungian' },
      { text: 'I sense this triggered old wounds — feelings about early people who let me down.', system: 'freudian' },
      { text: 'The betrayal reveals a contradiction in the relationship; the conflict is dialectically necessary.', system: 'hegelian' },
      { text: 'Their action forces me to ask: what do I actually want, independent of what they owe me?', system: 'lacanian' },
      { text: 'I feel rage and let myself feel it fully — active forgetting is healthier than ruminating.', system: 'nietzschean' },
      { text: 'This is the moment to deterritorialize the friendship and follow a new line of becoming.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq3',
    question: 'You find yourself scrolling social media for an hour when you meant to work. You think:',
    answers: [
      { text: 'Restlessness (uddhacca) and craving (lobha) overtook mindfulness — I need to anchor attention.', system: 'buddhist' },
      { text: 'Classic avoidance — I\'m procrastinating to escape something uncomfortable. What is the thought underneath?', system: 'cbt' },
      { text: 'My will surrendered to inclination instead of duty. I must act from principle, not appetite.', system: 'kantian' },
      { text: 'My inferior function grabbed control — the undeveloped part of me seeking stimulation and validation.', system: 'jungian' },
      { text: 'The scrolling is a symptom — a compromise between a repressed wish and the demand to work.', system: 'freudian' },
      { text: 'The contradiction between what I meant to do and what I did is the dialectic of finite will.', system: 'hegelian' },
      { text: 'I\'m answering the Other\'s endless demand for my attention — I need to locate my own desire.', system: 'lacanian' },
      { text: 'I lack will. I need to impose discipline on myself — weakness of will is the beginning of decay.', system: 'nietzschean' },
      { text: 'My desire is following a molecular line — maybe this flow is pointing somewhere interesting.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq4',
    question: 'Someone asks your opinion on a moral dilemma. Your starting point is:',
    answers: [
      { text: 'What causes the least suffering and arises from the most wholesome intention?', system: 'buddhist' },
      { text: 'What does the evidence say about consequences, and am I thinking clearly about them?', system: 'cbt' },
      { text: 'What maxim could be universalized without contradiction? What respects every person\'s dignity?', system: 'kantian' },
      { text: 'What does the myth or symbol in this dilemma reveal about the deeper archetypal conflict?', system: 'jungian' },
      { text: 'What unconscious drives are at play in both parties, and what would honest self-knowledge require?', system: 'freudian' },
      { text: 'The dilemma is a contradiction that points toward a higher synthesis — what does that look like?', system: 'hegelian' },
      { text: 'What does each party really desire beneath their stated position? Who is the subject here?', system: 'lacanian' },
      { text: 'Which choice affirms life, creativity, and self-overcoming rather than resentment or decline?', system: 'nietzschean' },
      { text: 'I follow the assemblage — what lines of flight does this situation open, regardless of prior rules?', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq5',
    question: 'You feel intense envy of a colleague\'s success. Your healthiest response is:',
    answers: [
      { text: 'Cultivate sympathetic joy (muditā) — practice genuinely rejoicing in their good fortune.', system: 'buddhist' },
      { text: 'Challenge the unhelpful comparison and ask what "realistic benchmarking" of my own progress looks like.', system: 'cbt' },
      { text: 'Envy violates their dignity as an end in themselves. What duty do I have to act from good will instead?', system: 'kantian' },
      { text: 'Ask: what quality in them am I projecting my own unlived potential onto?', system: 'jungian' },
      { text: 'Trace the envy — whose success did I envy as a child? What early wound is this reactivating?', system: 'freudian' },
      { text: 'Their success negates my current position — this is the dialectical stimulus for my own development.', system: 'hegelian' },
      { text: 'I am mimetically desiring what they have — the real question is what I desire for myself.', system: 'lacanian' },
      { text: 'Envy is ressentiment — the sign of weakness. I must will my own ascent instead.', system: 'nietzschean' },
      { text: 'The envy is blocking a line of flight — I need to deterritorialize my own fixed sense of career.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq6',
    question: 'You feel a recurring sadness you can\'t explain. What do you do?',
    answers: [
      { text: 'Sit with it in meditation — observe it as vedanā (feeling-tone), don\'t grasp at explanations.', system: 'buddhist' },
      { text: 'Track the triggering thoughts and situations with a mood diary; look for distortion patterns.', system: 'cbt' },
      { text: 'Ask whether I am acting consistently with my own rational nature and duties — is my life authentic?', system: 'kantian' },
      { text: 'Let it speak through active imagination — give it a voice, a figure, a name.', system: 'jungian' },
      { text: 'Free-associate; try to reach the repressed memory or wish that keeps returning in this disguised form.', system: 'freudian' },
      { text: 'See the sadness as the negative moment — necessary tension before a forward movement.', system: 'hegelian' },
      { text: 'The sadness is what the Other left in me — what was foreclosed, what desire was never spoken.', system: 'lacanian' },
      { text: 'Feel it fully; the inability to feel, not the feeling itself, is the real danger.', system: 'nietzschean' },
      { text: 'Follow the sadness as a vector — it may be pointing toward an uncharted territory of becoming.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq7',
    question: 'You are offered a high-paying job that requires you to do something you find ethically questionable. You:',
    answers: [
      { text: 'Decline — wrong livelihood (sammā-ājīva) is not worth any price.', system: 'buddhist' },
      { text: 'Examine my fear of refusing — is it realistic catastrophizing? But ultimately my values guide me.', system: 'cbt' },
      { text: 'Refuse immediately — duty cannot be purchased by inclination or money.', system: 'kantian' },
      { text: 'Ask what the "shadow" of financial security is buying — am I selling my individuation?', system: 'jungian' },
      { text: 'Notice the conflict between my ego ideal and the offer — what does taking it say about my superego?', system: 'freudian' },
      { text: 'Consider: does this contradiction serve any dialectical purpose, or is it a dead-end compromise?', system: 'hegelian' },
      { text: 'Ask what desire (not obligation) is driving my hesitation — whose ethics am I actually following?', system: 'lacanian' },
      { text: 'A noble person creates their own values — do the work only if I have genuinely chosen it, not out of fear.', system: 'nietzschean' },
      { text: 'Decline and follow the line of flight — I refuse to be captured by the apparatus of this institution.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq8',
    question: 'Your closest relationship is in crisis. At root, you believe the problem is:',
    answers: [
      { text: 'Clinging (upādāna) — we are both attached to a fixed idea of each other instead of seeing clearly.', system: 'buddhist' },
      { text: 'We\'ve both fallen into distorted thinking patterns that reinforce each other.', system: 'cbt' },
      { text: 'Neither of us has been treating the other as a full end in themselves — we\'ve been using each other.', system: 'kantian' },
      { text: 'We are each projecting our shadow and anima/animus onto the other instead of owning them.', system: 'jungian' },
      { text: 'Unresolved transferences — we are replaying earlier relationships through this one.', system: 'freudian' },
      { text: 'The relationship hit a contradiction that must either be resolved dialectically or end the synthesis.', system: 'hegelian' },
      { text: 'We each want the Other to complete us — we haven\'t taken responsibility for our own desire.', system: 'lacanian' },
      { text: 'Weakness — one or both of us chose comfort over the courage to be honest.', system: 'nietzschean' },
      { text: 'We\'ve become too territorialized — the relationship needs deterritorializing or it will ossify.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq9',
    question: 'When you look at society\'s problems, the deepest cause seems to be:',
    answers: [
      { text: 'Mass delusion (moha) — people mistake conditioned phenomena for a permanent, satisfying reality.', system: 'buddhist' },
      { text: 'Distorted thinking at scale — cognitive errors baked into culture that go unexamined.', system: 'cbt' },
      { text: 'Failure to universalize — people act on maxims they would never accept if applied to themselves.', system: 'kantian' },
      { text: 'Collective shadow projection — societies cast their darkness onto out-groups instead of integrating it.', system: 'jungian' },
      { text: 'Repressed aggression displaced onto institutions and ideologies — civilization and its discontents.', system: 'freudian' },
      { text: 'The contradictions of the present order must be worked through dialectically — there is no shortcut.', system: 'hegelian' },
      { text: 'Master discourses enforcing compliance — the symbolic order must be traversed, not just criticized.', system: 'lacanian' },
      { text: 'Slave morality — mediocrity resents greatness; the herd pulls everyone down.', system: 'nietzschean' },
      { text: 'The State apparatus captures all flows and productive energies — we need lines of flight.', system: 'deleuzian' },
    ],
  },
  {
    id: 'sq10',
    question: 'When you feel at your most alive and authentic, what is happening?',
    answers: [
      { text: 'I am fully present — mindful, without grasping or aversion, clear and equanimous.', system: 'buddhist' },
      { text: 'I am thinking clearly, acting according to my values, and not being run by distorted thoughts.', system: 'cbt' },
      { text: 'I am acting from principle alone — doing what is right regardless of what it costs me.', system: 'kantian' },
      { text: 'I feel I am becoming who I truly am — more whole, integrated, real than my everyday persona.', system: 'jungian' },
      { text: 'Something that was blocked has released — creative energy flows again without inhibition.', system: 'freudian' },
      { text: 'I can feel the contradiction in myself resolving into a higher understanding — a moment of Aufhebung.', system: 'hegelian' },
      { text: 'I am following my own desire, not the Other\'s demand — I have taken my desire as my own.', system: 'lacanian' },
      { text: 'I am overcoming something — an old limit, a fear, a habit. I feel strength, not comfort.', system: 'nietzschean' },
      { text: 'I am in a flow — deterritorialized, becoming, moving fast along an unexpected line.', system: 'deleuzian' },
    ],
  },
];

// Agreement statements — rate 1 (strongly disagree) to 5 (strongly agree)
// Score = (rating - 1) / 4 * 2  mapped onto system
export const AGREEMENT_QUESTIONS = [
  { id: 'aq1', statement: 'Most of my suffering comes from clinging to things that cannot last.', system: 'buddhist' },
  { id: 'aq2', statement: 'If I could just think more clearly and accurately, most of my emotional problems would ease.', system: 'cbt' },
  { id: 'aq3', statement: 'An action is right only if I could will that everyone act on the same principle.', system: 'kantian' },
  { id: 'aq4', statement: 'The parts of myself I dislike most are projections of qualities I haven\'t yet integrated.', system: 'jungian' },
  { id: 'aq5', statement: 'Much of what I do is driven by wishes and conflicts I\'m not consciously aware of.', system: 'freudian' },
  { id: 'aq6', statement: 'Opposing ideas are not simply contradictions — they contain each other and point toward a higher truth.', system: 'hegelian' },
  { id: 'aq7', statement: 'Desire is never really about the object — it\'s about a lack that the object promises but cannot fill.', system: 'lacanian' },
  { id: 'aq8', statement: 'The highest thing a person can do is overcome their previous limits and create their own values.', system: 'nietzschean' },
  { id: 'aq9', statement: 'The most creative moments in life come from escaping established categories and following unexpected connections.', system: 'deleuzian' },
  { id: 'aq10', statement: 'Real freedom is impossible if you\'re still defined by what society or tradition expects of you.', system: 'nietzschean' },
];
