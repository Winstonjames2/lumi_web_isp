"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

type FAQItem = {
  question: string;
  answer: string;
};

type FAQAccordionProps = {
  items: FAQItem[];
};

export function FAQAccordion({ items }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState(0);
  const id = useId();

  return (
    <div className="product-faq-list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <article
            key={item.question}
            className="product-faq-item"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`${id}-${index}`}
              className="product-faq-toggle"
              onClick={() => setOpenIndex(isOpen ? -1 : index)}
            >
              <span>
                {item.question}
              </span>
              <ChevronDown
                size={19}
                aria-hidden="true"
              />
            </button>
            <div
              id={`${id}-${index}`}
              className="product-faq-answer"
              aria-hidden={!isOpen}
            >
              <div className="overflow-hidden">
                <p>
                  {item.answer}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
