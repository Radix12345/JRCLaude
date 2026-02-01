const categories = [
  {
    id: 'cat1',
    name: 'Discipline',
    slug: 'discipline',
    icon: '🎯',
    color: '#1A2F4B',
    description: 'The bridge between goals and accomplishment',
    quote: 'Discipline is the bridge between goals and accomplishment.',
    concepts: [
      {
        id: 'disc1',
        title: 'The Bridge Principle',
        quote: 'Discipline is the bridge between goals and accomplishment.',
        explanation: 'Discipline isn\'t the goal itself, nor is it the achievement. It\'s the connecting structure that allows you to cross from where you are (having a goal) to where you want to be (accomplishing it). Without this bridge, you\'re stranded on one side of the river.',
        application: 'Think of one goal you have right now. What specific daily discipline would act as your bridge? If you want to lose 20 pounds, the discipline might be "No eating after 7pm." That\'s your bridge.',
        reflection: 'What bridge do you need to build today?',
        relatedConcepts: ['disc2', 'disc3', 'goal1'],
        exercises: [
          'List your top 3 goals',
          'For each goal, identify the specific discipline needed',
          'Choose one discipline to start TODAY',
          'Set up a tracking system for this discipline'
        ]
      },
      {
        id: 'disc2',
        title: 'Ounces vs Tons',
        quote: 'We must all suffer from one of two pains: the pain of discipline or the pain of regret. The difference is discipline weighs ounces while regret weighs tons.',
        explanation: 'Every day you face micro-choices. The discipline to exercise today causes slight discomfort (ounces). The regret of not exercising for years causes massive pain when health fails (tons). The choice seems obvious when weighed this way.',
        application: 'What "ounces of discipline" are you avoiding that will become "tons of regret"?',
        reflection: 'Are you choosing ounces of pain now or tons later?',
        relatedConcepts: ['disc1', 'disc3', 'choice1'],
        exercises: [
          'List areas where you\'re avoiding discipline',
          'For each, calculate the future "ton" of regret',
          'Choose to pay the "ounce" price today',
          'Journal how it feels to choose discipline'
        ]
      },
      {
        id: 'disc3',
        title: 'The Compound Effect',
        quote: 'You don\'t have to change that much for it to make a great deal of difference. A few simple disciplines can have a major impact on how your life works out.',
        explanation: 'Small, consistent disciplines compound over time like interest in a bank account. 1% improvement daily equals 37x better in one year.',
        application: 'Name 3 daily disciplines that would transform your life if maintained for 90 days.',
        reflection: 'What small discipline could I start today?',
        relatedConcepts: ['disc1', 'disc2', 'fund1'],
        exercises: [
          'Calculate: 1% better daily for 90 days',
          'Choose your 3 keystone disciplines',
          'Create a 90-day tracker',
          'Start day 1 immediately'
        ]
      }
    ]
  },
  {
    id: 'cat2',
    name: 'Success',
    slug: 'success',
    icon: '🏆',
    color: '#C19A6B',
    description: 'Something you attract by the person you become',
    quote: 'Success is not to be pursued; it is to be attracted by the person you become.',
    concepts: [
      {
        id: 'succ1',
        title: 'Attraction vs Pursuit',
        quote: 'Success is not to be pursued; it is to be attracted by the person you become.',
        explanation: 'Stop chasing success. Instead, become the type of person success is attracted to. Develop skills, character, discipline, and knowledge. Success will find you.',
        application: 'What type of person attracts the success you want? List 5 characteristics.',
        reflection: 'Am I chasing or attracting?',
        relatedConcepts: ['pers1', 'disc1', 'skill1'],
        exercises: [
          'Define the "successful you"',
          'Identify gaps between current and ideal',
          'Create development plan',
          'Work on becoming, not getting'
        ]
      }
    ]
  },
  {
    id: 'cat3',
    name: 'Goals',
    slug: 'goals',
    icon: '🎪',
    color: '#8B9D83',
    description: 'What makes of you is more valuable than what you get',
    quote: 'The major reason for setting a goal is for what it makes of you to accomplish it.',
    concepts: [
      {
        id: 'goal1',
        title: 'The Real Value',
        quote: 'The major reason for setting a goal is for what it makes of you to accomplish it. What it makes of you will always be the far greater value than what you get.',
        explanation: 'Goals are personal development tools. The achievement matters less than who you become in pursuit of it. A million-dollar goal makes you into a million-dollar person.',
        application: 'For your biggest goal, list what you\'ll have to become to achieve it.',
        reflection: 'What is this goal making of me?',
        relatedConcepts: ['pers1', 'disc1', 'succ1'],
        exercises: [
          'Write your top 3 goals',
          'For each, describe who you must become',
          'Focus on the becoming, not the getting',
          'Measure personal growth, not just results'
        ]
      }
    ]
  },
  {
    id: 'cat4',
    name: 'Personal Development',
    slug: 'personal-development',
    icon: '🌱',
    color: '#722F37',
    description: 'The master key to your better future',
    quote: 'Work harder on yourself than you do on your job.',
    concepts: [
      {
        id: 'pers1',
        title: 'The Master Key',
        quote: 'The major key to your better future is YOU.',
        explanation: 'Everything improves when you improve. Your income rarely exceeds your personal development. Invest in yourself first and foremost.',
        application: 'What book, course, or skill should you invest in this month?',
        reflection: 'Am I investing more in myself or in distractions?',
        relatedConcepts: ['edu1', 'succ1', 'goal1'],
        exercises: [
          'Assess current self-investment',
          'Budget for personal development',
          'Schedule daily learning time',
          'Track your growth weekly'
        ]
      }
    ]
  }
];

module.exports = {
  categories,
  findConcept: (id) => {
    for (let cat of categories) {
      const concept = cat.concepts.find(c => c.id === id);
      if (concept) return { ...concept, categoryName: cat.name, categorySlug: cat.slug };
    }
    return null;
  }
};