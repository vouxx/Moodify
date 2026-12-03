import type { KeyboardEvent } from "react";

/** role="button" 요소를 Enter/Space로 실행할 수 있게 하는 onKeyDown 핸들러
 *  (안쪽 링크·버튼에서 올라온 키 입력은 무시)
 */
export function activateOnKey(action: () => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };
}
