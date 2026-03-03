/**
 * ContentSection Component
 *
 * Text content editors for headline and subheadline with size controls.
 */

import { useState, useEffect } from "react";
import type { Screenshot } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { RichTextEditor } from "../RichTextEditor";
import { SLIDER_RANGES, STYLES } from "./constants";

interface ContentSectionProps {
  /** Active screenshot data */
  screenshot: Screenshot;
  /** Headline font size */
  headlineFontSize: number;
  /** Subheadline font size */
  subheadlineFontSize: number;
  /** Update screenshot handler */
  onUpdateScreenshot: (updates: Partial<Screenshot>) => void;
  /** Set headline font size handler */
  onHeadlineSizeChange: (size: number) => void;
  /** Set subheadline font size handler */
  onSubheadlineSizeChange: (size: number) => void;
}

/**
 * A number input that lets the user type freely and only commits on blur/Enter.
 */
const SizeInput = ({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) => {
  const [draft, setDraft] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  // Sync draft with external value when not focused
  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value));
    }
  }, [value, isFocused]);

  const commit = () => {
    const v = Number(draft);
    if (!Number.isNaN(v) && v > 0 && draft !== "") {
      onChange(Math.round(v));
    } else {
      setDraft(String(value));
    }
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={draft}
      onFocus={() => setIsFocused(true)}
      onBlur={() => {
        setIsFocused(false);
        commit();
      }}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commit();
          (e.target as HTMLInputElement).blur();
        }
      }}
      className="w-12 bg-[#2a2a2a] text-white text-xs text-center rounded px-1 py-1 border border-white/10 outline-none focus:border-white/30"
    />
  );
};

/**
 * ContentSection - Text content editors with size controls
 *
 * Rich text editors for headline and subheadline, each with
 * a combined slider + number input for font size.
 *
 * @param props - Component props
 */
export const ContentSection = ({
  screenshot,
  headlineFontSize,
  subheadlineFontSize,
  onUpdateScreenshot,
  onHeadlineSizeChange,
  onSubheadlineSizeChange,
}: ContentSectionProps) => (
  <SidebarSection title="Content">
    <div className="space-y-4">
      {/* Headline */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Headline</label>
        <RichTextEditor
          value={screenshot.headline}
          onChange={(html) => onUpdateScreenshot({ headline: html })}
          placeholder="Enter headline..."
        />
        <div className="flex items-center gap-2 mt-1.5">
          <input
            type="range"
            min={SLIDER_RANGES.headlineSize.min}
            max={SLIDER_RANGES.headlineSize.max}
            value={headlineFontSize}
            onChange={(e) => onHeadlineSizeChange(Number(e.target.value))}
            className={`flex-1 ${STYLES.rangeSlider}`}
          />
          <div className="flex items-center">
            <SizeInput
              value={headlineFontSize}
              onChange={onHeadlineSizeChange}
            />
            <span className="text-[10px] text-gray-500 ml-1">px</span>
          </div>
        </div>
      </div>

      {/* Subheadline */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Subheadline</label>
        <RichTextEditor
          value={screenshot.subheadline}
          onChange={(html) => onUpdateScreenshot({ subheadline: html })}
          placeholder="Enter subheadline..."
        />
        <div className="flex items-center gap-2 mt-1.5">
          <input
            type="range"
            min={SLIDER_RANGES.subheadlineSize.min}
            max={SLIDER_RANGES.subheadlineSize.max}
            value={subheadlineFontSize}
            onChange={(e) => onSubheadlineSizeChange(Number(e.target.value))}
            className={`flex-1 ${STYLES.rangeSlider}`}
          />
          <div className="flex items-center">
            <SizeInput
              value={subheadlineFontSize}
              onChange={onSubheadlineSizeChange}
            />
            <span className="text-[10px] text-gray-500 ml-1">px</span>
          </div>
        </div>
      </div>
    </div>
  </SidebarSection>
);
