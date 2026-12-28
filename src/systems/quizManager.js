
let questionBank = [];

export async function loadQuestions() {

  if (questionBank.length > 0) {
    return questionBank;
  }

  const response = await fetch(
    `${import.meta.env.BASE_URL}data/questions.csv`
  );

  if (!response.ok) {
    throw new Error('無法讀取 CSV 題庫');
  }

  const text = await response.text();

  const lines = text
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/);

  questionBank = lines.slice(1)
    .filter(line => line.trim())
    .map(line => {

      const [
        id, category, question,
        A, B, C, D,
        answer, hint, explanation
      ] = line.split(',');

      return {
        id,
        category,
        question,
        options: { A, B, C, D },
        answer,
        hint,
        explanation
      };
    });

  if (
    questionBank.length < 10 ||
    questionBank.some(q =>
      !q.explanation || !q.options[q.answer]
    )
  ) {
    questionBank = [];
    throw new Error('題庫格式或題目數量不正確');
  }

  return questionBank;
}

export async function getQuestions(category, count) {

  const bank = await loadQuestions();

  const pool = category === 'final'
    ? [...bank]
    : bank.filter(q => q.category === category);

  for (let i = pool.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}
