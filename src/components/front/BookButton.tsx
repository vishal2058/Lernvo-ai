"use client";

import { Ico } from "./Icons";

/** Goes to the form on the same page with this workshop already chosen. */
export default function BookButton({ topic }: { topic: string }) {
  const choose = () => {
    const select = document.querySelector<HTMLSelectElement>('.wk-form select[name="topic"]');
    if (select) select.value = topic;
  };
  return (
    <a href="#colleges" className="wk-btn full" data-topic={topic} onClick={choose}>
      Book This Workshop <Ico name="arrow" />
    </a>
  );
}
