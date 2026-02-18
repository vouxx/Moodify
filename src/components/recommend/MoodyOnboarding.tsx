"use client";

import { useState } from "react";
import { MdArrowForward, MdCheck } from "react-icons/md";
import type { IconType } from "react-icons";
import {
  LuMic, LuHeadphones, LuMusic, LuGuitar, LuLeaf, LuActivity,
  LuDisc3, LuDisc, LuStar, LuRadio, LuCoffee, LuGlobe,
  LuLaptop, LuDumbbell, LuNavigation, LuMoon, LuPartyPopper,
  LuSofa, LuCookingPot, LuCar,
  LuZap, LuCloud, LuWaves, LuShuffle,
} from "react-icons/lu";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import type { MoodyProfile } from "@/types/user";

const GENRE_OPTIONS: { id: string; label: string; icon: IconType }[] = [
  { id: "pop", label: "팝", icon: LuMic },
  { id: "hip-hop", label: "힙합", icon: LuHeadphones },
  { id: "r-n-b", label: "R&B", icon: LuMusic },
  { id: "rock", label: "록", icon: LuGuitar },
  { id: "indie", label: "인디", icon: LuLeaf },
  { id: "electronic", label: "일렉트로닉", icon: LuActivity },
  { id: "jazz", label: "재즈", icon: LuDisc3 },
  { id: "classical", label: "클래식", icon: LuDisc },
  { id: "k-pop", label: "K-POP", icon: LuStar },
  { id: "acoustic", label: "어쿠스틱", icon: LuRadio },
  { id: "lo-fi", label: "로파이", icon: LuCoffee },
  { id: "latin", label: "라틴", icon: LuGlobe },
];

const SITUATION_OPTIONS: { id: string; label: string; icon: IconType }[] = [
  { id: "work", label: "일·공부할 때", icon: LuLaptop },
  { id: "workout", label: "운동할 때", icon: LuDumbbell },
  { id: "commute", label: "이동할 때", icon: LuNavigation },
  { id: "sleep", label: "잠들기 전", icon: LuMoon },
  { id: "party", label: "파티·모임", icon: LuPartyPopper },
  { id: "chill", label: "혼자 쉴 때", icon: LuSofa },
  { id: "cooking", label: "요리할 때", icon: LuCookingPot },
  { id: "driving", label: "드라이브", icon: LuCar },
];

const MOOD_OPTIONS: { id: string; label: string; icon: IconType }[] = [
  { id: "upbeat", label: "밝고 에너지 넘치는", icon: LuZap },
  { id: "chill", label: "잔잔하고 편안한", icon: LuCloud },
  { id: "deep", label: "깊고 감성적인", icon: LuWaves },
  { id: "any", label: "그때그때 달라", icon: LuShuffle },
];

interface Props {
  onComplete: (profile: MoodyProfile) => void;
}

export default function MoodyOnboarding({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState("");
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>([]);
  const [situations, setSituations] = useState<string[]>([]);
  const [moodPref, setMoodPref] = useState("");

  const toggleGenre = (id: string) => {
    setFavoriteGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleSituation = (id: string) => {
    setSituations((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleComplete = () => {
    onComplete({
      nickname: nickname || undefined,
      favoriteGenres,
      listeningSituations: situations,
      moodPreference: moodPref || undefined,
      onboardingDone: true,
      updatedAt: new Date(),
    });
  };

  const canNext =
    (step === 0) ||
    (step === 1 && favoriteGenres.length > 0) ||
    (step === 2 && situations.length > 0) ||
    (step === 3 && moodPref);

  return (
    <div className="max-w-lg mx-auto">
      {/* 진행 바 */}
      <div className="flex gap-1.5 mb-8">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all ${
              i < step ? "bg-pink" : i === step ? "bg-pink/50" : "bg-border"
            }`}
          />
        ))}
      </div>

      {/* Step 0: 인사 + 닉네임 */}
      {step === 0 && (
        <div className="text-center">
          <MoodyAvatar size="lg" className="mx-auto mb-6" />
          <h2 className="text-xl font-bold mb-2">반가워! 나는 Moody야</h2>
          <p className="text-sm text-lightgray mb-6">
            너에 대해 조금만 알려주면 더 잘 맞는 음악을 골라줄 수 있어
          </p>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="뭐라고 부를까? (선택)"
            className="w-full max-w-xs mx-auto block px-4 py-3 rounded-xl bg-lineblack border border-border text-white text-sm placeholder:text-lightgray outline-none focus:border-accent/40 transition-colors text-center"
          />
        </div>
      )}

      {/* Step 1: 좋아하는 장르 */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-bold mb-1">
            {nickname ? `${nickname}` : "너"}는 어떤 음악 좋아해?
          </h2>
          <p className="text-sm text-lightgray mb-5">여러 개 골라도 돼 (1개 이상)</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {GENRE_OPTIONS.map((g) => {
              const selected = favoriteGenres.includes(g.id);
              const Icon = g.icon;
              return (
                <button
                  key={g.id}
                  onClick={() => toggleGenre(g.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${
                    selected
                      ? "bg-accent/15 border border-accent/30 text-white"
                      : "bg-lineblack border border-transparent hover:border-border text-lightgray hover:text-white"
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="font-medium">{g.label}</span>
                  {selected && <MdCheck size={16} className="ml-auto text-accent" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: 언제 듣는지 */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-bold mb-1">주로 언제 음악 들어?</h2>
          <p className="text-sm text-lightgray mb-5">여러 개 골라도 돼</p>
          <div className="grid grid-cols-2 gap-2">
            {SITUATION_OPTIONS.map((s) => {
              const selected = situations.includes(s.id);
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSituation(s.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${
                    selected
                      ? "bg-accent/15 border border-accent/30 text-white"
                      : "bg-lineblack border border-transparent hover:border-border text-lightgray hover:text-white"
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="font-medium">{s.label}</span>
                  {selected && <MdCheck size={16} className="ml-auto text-accent" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3: 무드 성향 */}
      {step === 3 && (
        <div>
          <h2 className="text-lg font-bold mb-1">평소에 어떤 느낌의 음악이 끌려?</h2>
          <p className="text-sm text-lightgray mb-5">하나만 골라줘</p>
          <div className="grid gap-2">
            {MOOD_OPTIONS.map((m) => {
              const selected = moodPref === m.id;
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setMoodPref(m.id)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm transition-all ${
                    selected
                      ? "bg-accent/15 border border-accent/30 text-white"
                      : "bg-lineblack border border-transparent hover:border-border text-lightgray hover:text-white"
                  }`}
                >
                  <Icon size={20} className="shrink-0" />
                  <span className="font-medium">{m.label}</span>
                  {selected && <MdCheck size={16} className="ml-auto text-accent" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 하단 버튼 */}
      <div className="flex justify-between mt-8">
        {step > 0 ? (
          <button
            onClick={() => setStep((s) => s - 1)}
            className="px-4 py-2 text-sm text-lightgray hover:text-white transition-colors"
          >
            이전
          </button>
        ) : (
          <div />
        )}

        {step < 3 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canNext}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              canNext
                ? "bg-accent text-white hover:bg-accent-hover shadow-lg shadow-black/5"
                : "bg-lineblack text-lightgray cursor-not-allowed"
            }`}
          >
            다음 <MdArrowForward size={16} />
          </button>
        ) : (
          <button
            onClick={handleComplete}
            disabled={!canNext}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              canNext
                ? "bg-accent text-white hover:bg-accent-hover hover:shadow-lg shadow-black/5"
                : "bg-lineblack text-lightgray cursor-not-allowed"
            }`}
          >
            완료! 추천 시작하기
          </button>
        )}
      </div>

      {/* 건너뛰기 */}
      <button
        onClick={() => onComplete({ onboardingDone: true })}
        className="block mx-auto mt-4 text-xs text-lightgray/50 hover:text-lightgray transition-colors"
      >
        나중에 할게
      </button>
    </div>
  );
}
