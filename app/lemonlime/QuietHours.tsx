"use client";

import { useState } from "react";
import styles from "./lemonlime.module.css";

const haircutPrice = 50;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export default function QuietHours() {
  const [slots, setSlots] = useState(12);
  const [bookings, setBookings] = useState(4);
  const [discount, setDiscount] = useState(10);
  const offerPrice = haircutPrice * (100 - discount) / 100;

  return (
    <section id="quiet-hours" className={styles.tool} aria-labelledby="tool-title">
      <h2 id="tool-title">Quiet Hours Planner</h2>
      <p className={styles.toolIntro}>Try an employee perk for a barbershop with a {dollars.format(haircutPrice)} haircut.</p>

      <div className={styles.controls}>
        <label>
          <span>Open slots per week</span>
          <strong aria-hidden="true">{slots}</strong>
          <input type="range" min={1} max={20} value={slots} onChange={event => {
            const nextSlots = event.currentTarget.valueAsNumber;
            setSlots(nextSlots);
            setBookings(current => Math.min(current, nextSlots));
          }} />
        </label>
        <label>
          <span>Bookings to aim for</span>
          <strong aria-hidden="true">{bookings}</strong>
          <input type="range" min={0} max={slots} value={bookings} onChange={event => setBookings(event.currentTarget.valueAsNumber)} />
        </label>
        <label>
          <span>Employee discount</span>
          <strong aria-hidden="true">{discount}%</strong>
          <input type="range" min={5} max={30} step={5} value={discount} aria-valuetext={`${discount}%`} onChange={event => setDiscount(event.currentTarget.valueAsNumber)} />
        </label>
      </div>

      <div className={styles.toolResult} aria-live="polite">
        <div className={styles.slotGrid} aria-hidden="true">
          {Array.from({ length: slots }, (_, index) => <span key={index} data-filled={index < bookings} />)}
        </div>
        <span>{bookings} of {slots} slots filled in this scenario</span>
        <div className={styles.toolTotal}>
          <strong>{dollars.format(bookings * offerPrice)}</strong>
          <span>Weekly sales from these bookings<br />{dollars.format(offerPrice)} per haircut with the perk</span>
        </div>
      </div>

      <details className={styles.example}>
        <summary>See the offer an employer could share</summary>
        <p>There’s a barbershop near your office offering {discount}% off weekday haircuts for your team. Each cut is {dollars.format(offerPrice)}, and employees can book directly through a private link. Would you be open to sharing it with your team?</p>
      </details>
    </section>
  );
}
