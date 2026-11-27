import { useCallback, useEffect, useRef, useState } from 'react';
import { readRecord, recordBestHigh } from '@/lib/gameRecords';
import { TYPING_SAMPLES_EN } from '@/data/typingSamplesEn';
import { TYPING_SAMPLES_KO } from '@/data/typingSamplesKo';
import {
  TYPING_RECORD_KEY,
  typingUnitsForAddedSlice,
  type TypingLang,
} from '@/lib/typingUnits';

const ROUND_MS = 30_000;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Typing30Game() {
  const [lang, setLang] = useState<TypingLang>('ko');
  const [deck, setDeck] = useState<string[]>([]);
  const [line, setLine] = useState(0);
  const [input, setInput] = useState('');
  const [units, setUnits] = useState(0);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(30);
  const [liveCpm, setLiveCpm] = useState(0);
  const [finalCpm, setFinalCpm] = useState<number | null>(null);
  const startMs = useRef(0);
  const composingRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const unitsRef = useRef(0);
  /** IME 조합 표시와 무관하게, 맞힌 접두만 자소 집계 (조합 중 live 입력이 prev보다 길면 누락되던 버그 방지) */
  const validatedPrefixRef = useRef('');

  unitsRef.current = units;

  const bestKo = readRecord(TYPING_RECORD_KEY.ko);
  const bestEn = readRecord(TYPING_RECORD_KEY.en);

  const target = deck.length ? deck[line % deck.length] : '';

  const unitLabel = lang === 'ko' ? '두벌식 자소' : '문자';

  const applyInput = useCallback(
    (raw: string, options: { live?: boolean } = {}) => {
      if (!started || !target) {
        return;
      }
      if (options.live && lang === 'ko') {
        setInput(raw);
        return;
      }
      let validLen = 0;
      while (
        validLen < raw.length &&
        validLen < target.length &&
        raw[validLen] === target[validLen]
      ) {
        validLen += 1;
      }
      const next = raw.slice(0, validLen);
      const prevValid = validatedPrefixRef.current;
      if (next.length > prevValid.length) {
        const added = next.slice(prevValid.length);
        const addUnits = typingUnitsForAddedSlice(added, lang);
        setUnits((u) => u + addUnits);
        validatedPrefixRef.current = next;
      } else if (next.length < prevValid.length) {
        validatedPrefixRef.current = next;
      }
      setInput(next);
      if (next === target) {
        setLine((l) => l + 1);
        setInput('');
        validatedPrefixRef.current = '';
      }
    },
    [started, target, lang]
  );

  const calcCpm = (typedUnits: number, elapsedMs: number) => {
    const sec = Math.max(0.5, elapsedMs / 1000);
    return Math.round((typedUnits / sec) * 60);
  };

  const start = () => {
    const samples = lang === 'ko' ? TYPING_SAMPLES_KO : TYPING_SAMPLES_EN;
    setDeck(shuffle(samples));
    setLine(0);
    setInput('');
    setUnits(0);
    validatedPrefixRef.current = '';
    setLiveCpm(0);
    setFinalCpm(null);
    setStarted(true);
    setLeft(30);
    startMs.current = Date.now();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  useEffect(() => {
    if (!started) {
      return;
    }
    const recordKey = TYPING_RECORD_KEY[lang];
    const id = setInterval(() => {
      const elapsed = Date.now() - startMs.current;
      const remain = Math.max(0, ROUND_MS - elapsed);
      setLeft(Math.ceil(remain / 1000));
      setLiveCpm(calcCpm(unitsRef.current, elapsed));
      if (remain <= 0) {
        clearInterval(id);
        const cpm = calcCpm(unitsRef.current, ROUND_MS);
        setLiveCpm(cpm);
        setFinalCpm(cpm);
        recordBestHigh(recordKey, cpm);
        setStarted(false);
      }
    }, 200);
    return () => clearInterval(id);
  }, [started, lang]);

  return (
    <div className="game-panel">
      <p className="game-record-line">
        {started
          ? `30초 ${lang === 'ko' ? '한글' : '영어'} · 남은 ${left}초 · 분당 ${liveCpm}타 (${unitLabel})`
          : finalCpm !== null
            ? `종료 · 분당 ${finalCpm}타 (${unitLabel})`
            : '한글은 두벌식 자소 입력, 영어는 문자 기준 CPM입니다.'}
      </p>
      <p className="game-record-line">
        최고 한글 {bestKo ? `${bestKo}타` : '—'} · 영어 {bestEn ? `${bestEn}타` : '—'}
      </p>
      {!started && (
        <>
          <div className="typing-lang-pick" role="group" aria-label="타자 언어 선택">
            <button
              type="button"
              className={lang === 'ko' ? 'typing-lang-pick__btn typing-lang-pick__btn--active' : 'typing-lang-pick__btn'}
              onClick={() => setLang('ko')}
            >
              한글
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'typing-lang-pick__btn typing-lang-pick__btn--active' : 'typing-lang-pick__btn'}
              onClick={() => setLang('en')}
            >
              English
            </button>
          </div>
          <button type="button" onClick={start}>
            {finalCpm !== null ? '다시 하기' : '게임 시작'}
          </button>
        </>
      )}
      {(started || finalCpm !== null) && target && (
        <p className="typing-target">{deck[line % deck.length] ?? target}</p>
      )}
      {started && (
        <input
          ref={inputRef}
          className="typing-input"
          type="text"
          lang={lang === 'ko' ? 'ko' : 'en'}
          value={input}
          onChange={(e) => {
            if (composingRef.current && lang === 'ko') {
              applyInput(e.target.value, { live: true });
            } else {
              applyInput(e.target.value);
            }
          }}
          onCompositionStart={() => {
            if (lang === 'ko') {
              composingRef.current = true;
            }
          }}
          onCompositionEnd={(e) => {
            composingRef.current = false;
            applyInput(e.currentTarget.value);
          }}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="타자 입력"
        />
      )}
    </div>
  );
}

export default Typing30Game;