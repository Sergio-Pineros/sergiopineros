"use client";

import { CalendarCheck, CalendarDays, ChevronDown, Tag, type LucideIcon } from "lucide-react";
import { useState, type CSSProperties } from "react";
import styles from "./lemonlime.module.css";

const haircutPrice = 50;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

type PlannerSliderProps = {
  label: string;
  icon: LucideIcon;
  min: number;
  max: number;
  value: number;
  suffix?: string;
  onChange: (value: number) => void;
};

function PlannerSlider({ label, icon: Icon, min, max, value, suffix, onChange }: PlannerSliderProps) {
  const displayValue = `${value}${suffix ?? ""}`;
  const progress = (value - min) / (max - min);

  return (
    <label className={styles.sliderControl}>
      <span>{label}</span>
      <span className={styles.sliderValue} aria-hidden="true">
        <Icon size={17} strokeWidth={1.8} />
        <strong>{displayValue}</strong>
      </span>
      <input
        type="range"
        className={styles.slider}
        min={min}
        max={max}
        value={value}
        aria-valuetext={suffix ? displayValue : undefined}
        style={{ "--slider-progress": progress } as CSSProperties}
        onChange={event => onChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

export default function QuietHours() {
  const [slots, setSlots] = useState(12);
  const [bookings, setBookings] = useState(4);
  const [discount, setDiscount] = useState(10);
  const offerPrice = haircutPrice * (100 - discount) / 100;

  return (
    <section id="quiet-hours" className={styles.tool} aria-labelledby="tool-title">
      <h2 id="tool-title">Quiet Hours Planner</h2>
      <p className={styles.toolIntro}>Estimate weekly sales from a haircut perk. Regular price ${haircutPrice}.</p>

      <div className={styles.controls}>
        <PlannerSlider
          label="Open slots per week" icon={CalendarDays} min={1} max={20} value={slots}
          onChange={nextSlots => {
            setSlots(nextSlots);
            setBookings(current => Math.min(current, nextSlots));
          }}
        />
        <PlannerSlider
          label="Target bookings" icon={CalendarCheck} min={0} max={slots} value={bookings}
          onChange={setBookings}
        />
        <PlannerSlider
          label="Employee discount" icon={Tag} min={5} max={30} value={discount} suffix="%"
          onChange={setDiscount}
        />
      </div>

      <div className={styles.toolResult} aria-live="polite">
        <div className={styles.slotGrid} aria-hidden="true">
          {Array.from({ length: slots }, (_, index) => <span key={index} data-filled={index < bookings} />)}
        </div>
        <span>{bookings} of {slots} open slots booked</span>
        <div className={styles.toolTotal}>
          <strong>{dollars.format(bookings * offerPrice)}</strong>
          <span>Projected weekly sales<br />{dollars.format(offerPrice)} per haircut</span>
        </div>
      </div>

      <details className={styles.example}>
        <summary>Sample employee offer <ChevronDown size={18} aria-hidden="true" /></summary>
        <p>Get {discount}% off weekday haircuts near the office. Book through your team’s link and pay {dollars.format(offerPrice)} per cut.</p>
      </details>
    </section>
  );
}
