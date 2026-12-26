import Image from "next/image";
import ScrollTimeline, { type Milestone } from "@/components/ui/scroll-timeline";
import { STORY_YEARS, storyPhotoSrc } from "@/lib/story";

const archive = STORY_YEARS.flatMap(({ photos }) => photos);

function photograph(file: string, alt: string) {
  const photo = archive.find((item) => item.file === file);
  if (!photo) return null;
  return (
    <Image
      src={storyPhotoSrc(file)}
      alt={alt}
      width={photo.width}
      height={photo.height}
      data-portrait={photo.height > photo.width || undefined}
      sizes="(max-width: 480px) 78vw, 360px"
    />
  );
}

const milestones: Milestone[] = [
  {
    id: "robot",
    date: "2015",
    title: "A robot on my desk",
    description: "I grew up in Colombia. If you’d asked me back then what I wanted to make, I probably would’ve pointed to this little robot.",
    media: photograph("2015.jpg", "A small wheeled robot with two round sensors on a desk"),
  },
  {
    id: "camera",
    date: "2016",
    title: "Behind the camera",
    description: "Photography taught me to pay attention to light. Editing video taught me about timing. I still think about both when I design how something moves on a screen.",
    media: photograph("2016.jpg", "A silhouette against an orange and blue sunset"),
  },
  {
    id: "music",
    date: "2021",
    title: "17 Bits Records",
    description: "I co-founded a record label in Colombia. We worked with three artists and put on our first concert. Suddenly I was thinking about how to get people to show up for the music.",
    media: photograph("2021.jpg", "Two friends recording guitar beside a computer"),
  },
  {
    id: "studio",
    date: "2025",
    title: "Sergio & Co.",
    description: "I started a creative studio in Minnesota. My work with local businesses grew from shooting photos and video to designing brands and building websites.",
    media: photograph("2025 1.jpeg", "Sergio working at a laptop in a barbershop"),
  },
  {
    id: "software",
    date: "2026",
    title: "Inside a barbershop",
    description: "I designed SAVRON’s visual identity, then built the software behind the counter. The booking system handles different schedules for each barber and lets clients reschedule on their own.",
    media: <Image src="/projects/savron-crm.webp" alt="SAVRON’s appointment dashboard" width={1562} height={976} sizes="(max-width: 480px) 78vw, 360px" />,
  },
  {
    id: "chie",
    date: "Now",
    title: "Back to robots",
    description: "I’m in San Francisco working on Chiè. I’m exploring whether a small wrist gesture could close a robotic gripper while the operator keeps steering the arm.",
    media: photograph("end 2026 robot.jpg", "Sergio next to a glowing humanoid robot"),
  },
];

export default function PortfolioTimeline() {
  return (
    <section id="story" aria-label="Sergio’s story" tabIndex={-1}>
      <ScrollTimeline milestones={milestones} />
    </section>
  );
}
