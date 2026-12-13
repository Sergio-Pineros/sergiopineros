"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./growth.module.css";

const stops = [
  {
    label: "Partnerships",
    image: "partnerships",
    alt: "SAVRON partner dashboard showing a company booking link, employee bookings, and the balance due",
    width: 1320,
    height: 790,
    details: [
      ["Give each company a booking link", "Employees book through a private link with their company’s offer."],
      ["Decide who pays for the perk", "Set the discount, choose eligible services and split the cost with the employer."],
      ["Track bookings and balances", "The shop can see bookings by company and what each partner owes."],
    ],
  },
  {
    label: "Newsletter",
    image: "communications",
    alt: "SAVRON newsletter composer with audience filters, recipient selection and an email draft",
    width: 1320,
    height: 790,
    details: [
      ["Choose who gets the email", "Send to clients, E-Pass subscribers or a handpicked list."],
      ["Run a campaign from the shop", "Write and send a newsletter, announce an offer and check what’s already gone out."],
    ],
  },
  {
    label: "Bookings",
    image: "calendar",
    alt: "SAVRON calendar with barber filters, a walk-in button and the day’s appointments",
    width: 1347,
    height: 940,
    details: [
      ["Run the front desk", "Manage appointments and walk-ins from the same calendar."],
      ["Set up each chair", "Give each barber their own hours, services and prices. Clients can reschedule from their confirmation email or account."],
    ],
  },
  {
    label: "Clients & E-Pass",
    image: "clients",
    alt: "SAVRON client list showing last visit, visit count and membership tier",
    width: 1320,
    height: 790,
    details: [
      ["See who’s due back", "Use visit history and membership tiers to spot regulars who haven’t been in for a while."],
      ["Check in with a digital pass", "Scan an E-Pass at the shop to record a visit and manage the guest’s membership."],
    ],
  },
  {
    label: "Hiring",
    image: "hiring",
    alt: "SAVRON hiring pipeline with application stages and interview status",
    width: 1320,
    height: 790,
    details: [
      ["Find a barber for an open chair", "Build a shortlist by neighborhood, experience and service price."],
      ["Keep applications in one place", "Review experience and see who’s ready for an interview."],
    ],
  },
];

export default function SavronTour() {
  const [active, setActive] = useState(0);
  const stop = stops[active];

  return (
    <>
      <div className={styles.tourControls} role="group" aria-label="SAVRON product tour">
        {stops.map((item, index) => (
          <button key={item.label} type="button" aria-pressed={index === active}
            aria-controls="savron-tour-panel" onClick={() => setActive(index)}>{item.label}</button>
        ))}
      </div>
      <div id="savron-tour-panel" className={styles.featuredBody} aria-live="polite">
        <figure className={styles.featuredImage}>
          <Image src={`/growth/savron-${stop.image}.webp`} width={stop.width} height={stop.height}
            sizes="(max-width: 760px) 90vw, (max-width: 1440px) 56vw, 760px" alt={stop.alt} />
          <figcaption>Product screen shown with sample data.</figcaption>
        </figure>
        <div className={styles.featuredDetails}>
          <dl>
            {stop.details.map(([title, description]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <a href="https://sergioatelier.co/sergio#savron">See the full product tour</a>
        </div>
      </div>
    </>
  );
}
