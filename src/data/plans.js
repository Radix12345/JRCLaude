module.exports = {
  all: [
    {
      id: 'plan1',
      title: '30-Day Discipline Challenge',
      slug: '30-day-discipline',
      description: 'Build four foundational disciplines over 30 days',
      duration: '30 days',
      difficulty: 'Beginner',
      icon: '💪',
      overview: 'Establish one new discipline per week for 4 weeks, building a foundation of consistent action.',
      weeks: [
        {
          number: 1,
          title: 'Morning Discipline',
          focus: 'Wake up at designated time for 7 consecutive days',
          wisdom: 'Never begin the day until it is finished on paper.',
          dailyActions: [
            'Set alarm for chosen time',
            'Place alarm across room',
            'First action: make bed',
            'Next 15 minutes: plan day on paper'
          ],
          reflections: [
            { day: 3, prompt: 'How has early rising affected your day?' },
            { day: 7, prompt: 'What changed in your life this week?' }
          ]
        },
        {
          number: 2,
          title: 'Learning Discipline',
          focus: 'Read educational material 30 minutes daily',
          wisdom: 'Formal education will make you a living; self-education will make you a fortune.',
          dailyActions: [
            'Set specific time (non-negotiable)',
            'Choose quality material',
            'Take notes in journal',
            'Apply one idea daily'
          ],
          reflections: [
            { day: 3, prompt: 'What\'s the most valuable idea you\'ve learned?' },
            { day: 7, prompt: 'How are you different after a week of learning?' }
          ]
        },
        {
          number: 3,
          title: 'Financial Discipline',
          focus: 'Track every dollar spent for 7 days',
          wisdom: 'The rich invest their money and spend what is left; the poor spend their money and invest what is left.',
          dailyActions: [
            'Record every expense',
            'Categorize spending',
            'Identify one unnecessary expense',
            'Calculate weekly savings opportunity'
          ],
          reflections: [
            { day: 3, prompt: 'What surprised you about your spending?' },
            { day: 7, prompt: 'What will you change going forward?' }
          ]
        },
        {
          number: 4,
          title: 'Relationship Discipline',
          focus: 'Give full attention to one person daily',
          wisdom: 'One of the greatest gifts you can give to anyone is the gift of your attention.',
          dailyActions: [
            'Choose person each day',
            '15 minutes undivided attention',
            'No phone, no distractions',
            'Active listening only'
          ],
          reflections: [
            { day: 3, prompt: 'How did they respond to your attention?' },
            { day: 7, prompt: 'How did this discipline affect your relationships?' }
          ]
        }
      ]
    },
    {
      id: 'plan2',
      title: 'The Personal Philosophy Architect',
      slug: 'personal-philosophy',
      description: 'Define your life philosophy in 8 weeks',
      duration: '8 weeks',
      difficulty: 'Intermediate',
      icon: '🧭',
      overview: 'Systematically develop your personal philosophy through deep reflection and writing.',
      weeks: [
        {
          number: 1,
          title: 'Core Values',
          focus: 'Identify what matters most',
          wisdom: 'Your philosophy determines whether you will go for the disciplines or continue the errors.',
          dailyActions: [
            'List potential core values',
            'Narrow to top 5',
            'Define each in your own words',
            'Write why each matters'
          ]
        }
      ]
    },
    {
      id: 'plan3',
      title: 'Financial Independence Blueprint',
      slug: 'financial-independence',
      description: '90-day intensive financial transformation',
      duration: '90 days',
      difficulty: 'Advanced',
      icon: '💰',
      overview: 'Apply Rohn\'s financial wisdom to build wealth systematically.'
    }
  ]
};