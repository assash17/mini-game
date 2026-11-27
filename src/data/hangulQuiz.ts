export type HangulQuizItem = {
  chosung: string;
  answer: string;
  hint: string;
};

export const HANGUL_QUIZ_ITEMS: HangulQuizItem[] = [
  { chosung: 'ㅅㅇㄱ', answer: '사과', hint: '빨간 과일' },
  { chosung: 'ㅎㄱㄱ', answer: '학교', hint: '공부하는 곳' },
  { chosung: 'ㅊㅁㄱ', answer: '축구', hint: '공 차는 스포츠' },
  { chosung: 'ㅁㅇㅇ', answer: '물음', hint: '질문' },
  { chosung: 'ㅂㅌㄹ', answer: '병원', hint: '치료받는 곳' },
  { chosung: 'ㄱㅊㅇ', answer: '기차', hint: '철로 위' },
  { chosung: 'ㄴㅁㄹ', answer: '나무', hint: '숲' },
  { chosung: 'ㅍㄹㅈ', answer: '프로젝트', hint: '과제' },
  { chosung: 'ㅅㄹㄱ', answer: '세종', hint: '한글' },
  { chosung: 'ㅇㄹㅅ', answer: '연습', hint: '반복' },
];