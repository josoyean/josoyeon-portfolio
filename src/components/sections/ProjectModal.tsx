import { useEffect, useRef, useState, type TouchEvent } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { IndividualProject, ProjectPratItem } from "../../types";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { IconButton } from "../ui";

interface ProjectModalProps {
  project: IndividualProject;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const modalRef = useFocusTrap<HTMLDivElement>(true, onClose);
  const items = project.isPrats?.filter((item) => item.view) ?? [];
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const indexRef = useRef(0);
  const current = items[index];

  function goTo(next: number) {
    const currentIndex = indexRef.current;
    if (next === currentIndex || next < 0 || next >= items.length) return;
    setDirection(next > currentIndex ? 1 : -1);
    indexRef.current = next;
    setIndex(next);
  }

  useEffect(() => {
    indexRef.current = 0;
    setIndex(0);
    setDirection(0);
  }, [project.id]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (items.length < 2) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, pre, [contenteditable='true']")
      ) {
        return;
      }
      const next = indexRef.current + (event.key === "ArrowRight" ? 1 : -1);
      if (next < 0 || next >= items.length) return;
      event.preventDefault();
      goTo(next);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [items.length]);

  function onTouchStart(event: TouchEvent) {
    const touch = event.changedTouches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    goTo(indexRef.current + (dx < 0 ? 1 : -1));
  }

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <motion.div
        ref={modalRef}
        className="modal"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <h3 id="project-modal-title" className="modal__title">
            {project.title || project.introduce}
          </h3>
          <div className="modal__actions">
            <IconButton label="닫기" onClick={onClose}>
              <X size={14} />
            </IconButton>
          </div>
        </div>

        <div className="modal__body">
          {current && (
            <div
              className="modal__carousel"
              role="region"
              aria-roledescription="carousel"
              aria-label="구현 내용"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div
                key={index}
                className={`modal__carousel-slide${
                  direction === 0 ? "" : direction < 0 ? " is-prev" : " is-next"
                }`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} / ${items.length}`}
              >
                <PratSlide item={current} />
              </div>
            </div>
          )}
        </div>
        {items.length > 1 && (
          <div className="modal__carousel-nav">
            <button
              type="button"
              className="icon-btn"
              aria-label="이전"
              onClick={() => goTo(indexRef.current - 1)}
              disabled={index === 0}
            >
              <ChevronLeft size={14} />
            </button>
            <div className="modal__carousel-status">
              <span className="modal__carousel-count" aria-live="polite">
                {index + 1} / {items.length}
              </span>
              <div className="modal__carousel-dots">
                {items.map((item, i) => (
                  <button
                    key={`${item.title}-${i}`}
                    type="button"
                    className={`modal__carousel-dot${i === index ? " is-active" : ""}`}
                    aria-label={`${i + 1}번째`}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => goTo(i)}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="다음"
              onClick={() => goTo(indexRef.current + 1)}
              disabled={index === items.length - 1}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function PratSlide({ item }: { item: ProjectPratItem }) {
  return (
    <div className="modal__prat-item">
      {item.title && <h4 className="modal__prat-title">{item.title}</h4>}
      <div className="modal__prat-block">
        <span>문제</span>
        <p>{item.problem}</p>
      </div>
      {item.solution && (
        <div className="modal__prat-block">
          <span>해결</span>
          <p>{item.solution}</p>
        </div>
      )}
      {item.result && (
        <div className="modal__prat-block">
          <span>결과</span>
          <p>{item.result}</p>
        </div>
      )}
      {item.image && (
        <img src={item.image} alt="구현 예시" className="modal__prat-image" />
      )}
      {item.code && <CollapsibleCode code={item.code} />}
    </div>
  );
}

const COLLAPSED_LINES = 5;

function CollapsibleCode({ code }: { code: string }) {
  const [expanded, setExpanded] = useState(false);
  const canCollapse = code.split("\n").length > COLLAPSED_LINES;
  const collapsed = canCollapse && !expanded;

  return (
    <div className={`modal__prat-code-wrap${collapsed ? " is-collapsed" : ""}`}>
      <pre className="modal__prat-code">
        <code>{code}</code>
      </pre>
      {canCollapse && (
        <button
          type="button"
          className="modal__prat-code-toggle"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          {expanded ? "접기" : "더보기"}
          <ChevronDown size={14} />
        </button>
      )}
    </div>
  );
}
