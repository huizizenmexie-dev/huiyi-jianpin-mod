import Clarity from "@microsoft/clarity";

const CLARITY_PROJECT_ID = "xjm8do23p8";

export function initializeClarity() {
  const start = () => {
    Clarity.init(CLARITY_PROJECT_ID);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
