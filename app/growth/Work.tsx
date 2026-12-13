"use client";

import Image from "next/image";
import { ArrowUpRight, ArrowRight, X } from "lucide-react";
import { useRef, useState } from "react";
import styles from "./growth.module.css";

const projects = [
  {
    id: "estancia", name: "La Estancia Steakhouse", discipline: "Social & events",
    summary: "About 540K TikTok views in our first month",
    context: "La Estancia serves Argentine and Uruguayan food in Minnesota. Our team had a new TikTok account and a dining room to fill.",
    hypothesis: "I thought local creators could help people picture a night at the restaurant. An event would give them a date to put on the calendar.",
    problem: "A video could travel much farther than a diner would drive. We needed a way to tell whether local people were showing up.",
    work: "I led creative direction and video production, coordinated with the restaurant and worked with creators on short videos. We paired the posts with events and email invitations.",
    result: "In month one, our campaign reached roughly 540,000 TikTok views and added over 1,200 followers. The team estimated $15,000 in additional revenue.",
    lesson: "I’d ask guests how they found us at booking and compare their answers with event attendance. That would help us decide which collaborations to repeat.",
  },
  {
    id: "taste", name: "Taste Magazine", discipline: "Go-to-market",
    summary: "A preorder launch for the second issue",
    context: "Taste is a Minnesota print magazine about art and culture. I led creative direction and launch strategy for Issue 02.",
    hypothesis: "I thought readers would be more willing to preorder if they could see the cover, recognize a contributor and get a feel for the issue.",
    problem: "At a bookstore you can flip through a magazine. In an inbox, the reader has to decide whether to buy before holding a copy.",
    work: "I built the preorder email around the cover and contributors, with a direct link to order. For the publishing team, I proposed sending preview copies to local creatives and launching in person before expanding to select shops.",
    result: "Issue 02 shipped. The team could reuse the sequence of previews, preorder email and retail outreach for the next issue.",
    lesson: "For the next edition I’d give each contributor a trackable link so we could see which introductions led to orders.",
  },
  {
    id: "ecuabet", name: "Ecuabet", discipline: "Audience growth",
    summary: "An Instagram audience of 215K in under a year",
    context: "My first marketing role was at Ecuabet, an Ecuadorian sports betting company. I joined as a junior graphic designer and moved into Instagram content strategy.",
    hypothesis: "I thought people would recognize the brand more easily if the graphics, motion and creator posts felt like parts of the same campaign.",
    problem: "A promotion had to make sense in a still image, a short animation and a creator’s own voice.",
    work: "I designed graphics, oversaw motion work and coordinated influencer collaborations. Moving into strategy meant deciding what to publish alongside the people making each post.",
    result: "I helped grow the Instagram account to 215,000 followers in under a year.",
    lesson: "I learned to give collaborators a clear message and leave room for how they would say it. I’d measure follows per post alongside reach to compare formats.",
  },
  {
    id: "chaga", name: "The Chaga Co.", discipline: "E-commerce",
    summary: "Bringing an in-person sale to Shopify",
    context: "The Chaga Co. sells mushroom products in San Francisco. Much of its business happened in person, and the team wanted to grow online sales ahead of the holidays.",
    hypothesis: "I thought the store could answer the questions a shopper would normally ask at the counter, especially when choosing between a single order and a subscription.",
    problem: "Some products were missing online. The team also needed to address abandoned checkouts and make repeat orders easier.",
    work: "I worked on content strategy and partnerships. With the project team, I mapped a holiday plan for the founder covering product pages, gift bundles, subscriptions and follow-up emails.",
    result: "We delivered a phased proposal. It put the catalog and checkout first, followed by creator videos and a short series for social.",
    lesson: "I’d establish checkout completion and repeat purchase rates before scaling distribution. Those numbers would tell us which part of the store to work on next.",
  },
  {
    id: "onyx", name: "Onyx Lifestyle Club", discipline: "Event coverage",
    summary: "Extending a car rally beyond event day",
    context: "Onyx brings car enthusiasts together for rallies. I supported content production for one of the club’s events.",
    hypothesis: "I thought a series could give members something to share before the drive and a reason to revisit it afterward.",
    problem: "The cars and people would only be together for a short window. Anything we missed on the day was difficult to recreate.",
    work: "I helped the team plan coverage around three moments, the anticipation before the rally, the drive itself and the recap for members.",
    result: "The club had material to publish after the cars went home, extending coverage beyond the event.",
    lesson: "I’d plan the recap first. Knowing how the story ends makes it easier to decide which shots to get on the day.",
  },
  {
    id: "savron", name: "SAVRON", discipline: "Product & retention",
    summary: "Giving regulars a way to manage their next visit",
    context: "SAVRON is a Minneapolis barbershop. I worked with the team on its website, booking system and customer communication.",
    hypothesis: "I thought clients would find it easier to keep an appointment if they could move it directly from the confirmation email.",
    problem: "A client’s plans can change after booking. The new time also has to fit the individual barber’s schedule.",
    work: "The shop asked for two ways to make changes. I added a rescheduling link to the email and a second route through upcoming appointments in the member account. I also adjusted availability around barber feedback.",
    result: "Clients can now choose a new time from either place. The booking flow reflects the hours and intervals each barber uses.",
    lesson: "I’d track how often a rescheduled appointment turns into a completed visit. That would tell us how many bookings the feature helps keep.",
    url: "https://savronmn.com/",
  },
];

function Cover({ project }: { project: typeof projects[number] }) {
  return (
    <span className={styles.cover} data-project={project.id}>
      <Image src={'/growth/' + project.id + '.webp'} alt="" fill unoptimized />
    </span>
  );
}

export default function Work() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const active = projects[index];
  const next = (index + 1) % projects.length;
  return (
    <section id="work" className={styles.work}>
      <h2>Selected work</h2>
      <div className={styles.grid}>
        {projects.map((project, i) => (
          <article key={project.id}>
            <button aria-haspopup="dialog" onClick={() => {
              setIndex(i);
              dialog.current?.showModal();
              dialog.current?.scrollTo(0, 0);
            }}>
              <Cover project={project} />
              <span className={styles.title}>{project.name} <ArrowUpRight size={22} /></span>
              <span className={styles.summary}>{project.summary}</span>
            </button>
          </article>
        ))}
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="project-name"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <div className={styles.bar}>
            {active.discipline}
            <button aria-label="Close case study" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <div className={styles.story} key={active.id}>
            <h2 id="project-name">{active.name}</h2>
            <p>{active.context}</p>
            <Cover project={active} />
            <h3>My hypothesis</h3><p>{active.hypothesis}</p>
            <h3>The challenge</h3><p>{active.problem}</p>
            <h3>How we worked</h3><p>{active.work}</p>
            <h3>Outcome</h3><p>{active.result}</p>
            <h3>What I’d do next</h3><p>{active.lesson}</p>
            {active.url && <a href={active.url}>Visit SAVRON <ArrowUpRight size={18} /></a>}
            <button onClick={() => {
              setIndex(next);
              dialog.current?.scrollTo(0, 0);
              dialog.current?.querySelector('button')?.focus();
            }}>Next · {projects[next].name}<ArrowRight size={20} /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
