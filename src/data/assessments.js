export const PHQ9 = {
  title: 'PHQ-9 Depression Scale',
  instructions: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
  options: [
    { label: 'Not at all', value: 0 },
    { label: 'Several days', value: 1 },
    { label: 'More than half the days', value: 2 },
    { label: 'Nearly every day', value: 3 },
  ],
  questions: [
    'Little interest or pleasure in doing things',
    'Feeling down, depressed, or hopeless',
    'Trouble falling or staying asleep, or sleeping too much',
    'Feeling tired or having little energy',
    'Poor appetite or overeating',
    'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
    'Trouble concentrating on things, such as reading the newspaper or watching television',
    'Moving or speaking so slowly that other people could have noticed. Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
    'Thoughts that you would be better off dead, or of hurting yourself in some way',
  ],
  scoring: [
    { min: 0, max: 4, label: 'Minimal or no depression', color: 'green', description: 'Your responses suggest minimal or no depressive symptoms. Keep up the habits supporting your wellbeing.' },
    { min: 5, max: 9, label: 'Mild depression', color: 'yellow', description: 'Your responses suggest mild depressive symptoms. Monitoring your mood and speaking with someone you trust may be helpful.' },
    { min: 10, max: 14, label: 'Moderate depression', color: 'orange', description: 'Your responses suggest moderate depressive symptoms. Speaking with a mental health professional is recommended.' },
    { min: 15, max: 19, label: 'Moderately severe depression', color: 'red', description: 'Your responses suggest moderately severe depressive symptoms. Please consider reaching out to a mental health professional soon.' },
    { min: 20, max: 27, label: 'Severe depression', color: 'red', description: 'Your responses suggest severe depressive symptoms. Please reach out to a healthcare provider or crisis line as soon as possible.' },
  ],
};

export const GAD7 = {
  title: 'GAD-7 Anxiety Scale',
  instructions: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
  options: [
    { label: 'Not at all', value: 0 },
    { label: 'Several days', value: 1 },
    { label: 'More than half the days', value: 2 },
    { label: 'Nearly every day', value: 3 },
  ],
  questions: [
    'Feeling nervous, anxious, or on edge',
    'Not being able to stop or control worrying',
    'Worrying too much about different things',
    'Trouble relaxing',
    'Being so restless that it is hard to sit still',
    'Becoming easily annoyed or irritable',
    'Feeling afraid, as if something awful might happen',
  ],
  scoring: [
    { min: 0, max: 4, label: 'Minimal anxiety', color: 'green', description: 'Your responses suggest minimal anxiety symptoms.' },
    { min: 5, max: 9, label: 'Mild anxiety', color: 'yellow', description: 'Your responses suggest mild anxiety. Self-care strategies and monitoring may help.' },
    { min: 10, max: 14, label: 'Moderate anxiety', color: 'orange', description: 'Your responses suggest moderate anxiety. Consultation with a mental health professional is recommended.' },
    { min: 15, max: 21, label: 'Severe anxiety', color: 'red', description: 'Your responses suggest severe anxiety. Please seek support from a healthcare provider.' },
  ],
};

export function scoreAssessment(answers, assessment) {
  const total = answers.reduce((sum, v) => sum + v, 0);
  const band = assessment.scoring.find(s => total >= s.min && total <= s.max);
  return { total, band };
}
