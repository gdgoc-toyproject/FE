
export interface SurveyQuestion {
  id: number;
  question: string;
}

export const surveyQuestions: SurveyQuestion[] = [
  {
    id: 1,
    question: '새로운 것을 배울 때 이론과 개념을 먼저 이해하는 편이다.',
  },
  {
    id: 2,
    question: '직접 경험하고 실습하면서 배우는 것을 선호한다.',
  },
  {
    id: 3,
    question: '여러 사람과 의견을 나누며 문제를 해결하는 것이 좋다.',
  },
  {
    id: 4,
    question: '자료를 읽고 분석하는 활동에 흥미를 느낀다.',
  },
  {
    id: 5,
    question: '정해진 방식보다 새로운 아이디어를 생각해 내는 것이 좋다.',
  },
];
