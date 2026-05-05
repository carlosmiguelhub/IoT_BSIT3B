import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { initializeApp } from "firebase/app";
import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
};

function Button({ className = "", variant = "default", ...props }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-md text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-50 px-4 py-2";
  const styles =
    variant === "outline"
      ? "border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
      : "bg-slate-950 text-white hover:bg-slate-800";

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}

function Card({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`border bg-white text-slate-950 ${className}`} {...props} />;
}

function CardContent({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props} />;
}

type IconProps = { className?: string };

function MiniIcon({ label, className = "" }: IconProps & { label: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center justify-center ${className}`}>
      {label}
    </span>
  );
}

type MemberRole = "Leader" | "Assistant Leader" | "Member";

type Member = {
  name: string;
  role: MemberRole;
  individualGrade: string;
  individualFeedback: string;
};

type Group = {
  id: number;
  members: Member[];
  videoLink: string;
  grade: string;
  feedback: string;
};

type CriteriaRow = {
  criteria: string;
  description: string;
  points: number | string;
};

const ADMIN_PASSCODE = "admin123";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const groupsCollection = collection(db, "finalProjectGroups");

const initialGroups: Group[] = [
  {
    id: 1,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["ROSALES", "Ebale", "BATULAN", "Lopez", "CEREÑO", "Toledo"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 2,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["AZCUNA", "Juntilla", "MALAZARTE", "Ramos", "CANE"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 3,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["LUMAPAS", "Valencia", "ALIN", "GICA", "PISAO"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 4,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["DUMABOK", "Laurito", "ALMADEN", "MEDIO", "CABAÑERO"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 5,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["Arias", "PILAPIL", "NOVAL", "FLORES", "DROÑA"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 6,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["MENDOZA", "Ople", "MARAPO", "VILLAESTER", "Chiba"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 7,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["CAÑETE", "Yocut", "GONZALES", "Moradas", "LUBIANO"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 8,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["LABAY", "SOHON", "Durano", "MONTEGRANDE", "CORTES"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
  {
    id: 9,
    videoLink: "",
    grade: "",
    feedback: "",
    members: ["Mahinay", "PUNGTOD", "MATA", "COMAINGKING", "Alferez"].map((name) => ({
      name,
      role: "Member",
      individualGrade: "",
      individualFeedback: "",
    })),
  },
];

const projectCriteria: CriteriaRow[] = [
  {
    criteria: "Use of Arduino and Sensors",
    description: "Uses Arduino properly and includes at least 3 working sensors.",
    points: 20,
  },
  {
    criteria: "Functionality",
    description: "Project works as intended and performs the expected task.",
    points: 25,
  },
  {
    criteria: "Use of Other Components",
    description: "Uses additional components such as LED, buzzer, LCD, motor, relay, servo, etc.",
    points: 10,
  },
  {
    criteria: "Circuit Design and Wiring",
    description: "Wiring is organized, safe, and correctly connected.",
    points: 10,
  },
  {
    criteria: "Code Quality",
    description: "Code is understandable, organized, and includes proper logic.",
    points: 15,
  },
  {
    criteria: "Creativity and Innovation",
    description: "Project idea is creative, useful, or solves a real-life problem.",
    points: 10,
  },
  {
    criteria: "Teamwork and Participation",
    description: "Members contributed fairly to the project.",
    points: 10,
  },
  { criteria: "Total", description: "", points: 100 },
];

const individualCriteria: CriteriaRow[] = [
  {
    criteria: "Understanding of the Project",
    description: "Explains the purpose and function of the Arduino project clearly.",
    points: 20,
  },
  {
    criteria: "Explanation of Assigned Part",
    description: "Clearly explains their own contribution such as coding, wiring, sensor setup, design, or testing.",
    points: 20,
  },
  {
    criteria: "Explanation of Sensors and Components",
    description: "Describes how the sensors and other components work in the project.",
    points: 15,
  },
  {
    criteria: "Code and Circuit Explanation",
    description: "Can explain important parts of the code and circuit connections.",
    points: 15,
  },
  {
    criteria: "Communication Skills",
    description: "Speaks clearly, confidently, and uses appropriate terms.",
    points: 10,
  },
  {
    criteria: "Use of Visual Aid/Demonstration",
    description: "Uses the actual project, slides, diagram, or video to support the presentation.",
    points: 10,
  },
  {
    criteria: "Answering Questions",
    description: "Answers questions correctly and shows understanding.",
    points: 10,
  },
  { criteria: "Total", description: "", points: 100 },
];

type SampleProject = {
  title: string;
  sensors: string[];
  components: string;
  description: string;
};

const sampleProjects: SampleProject[] = [
  {
    title: "Smart Home Security System",
    sensors: ["PIR Motion Sensor", "Ultrasonic Sensor", "LDR Light Sensor"],
    components: "Buzzer, LED, LCD, servo motor",
    description:
      "Detects movement, checks distance near a door or window, and uses light detection to activate alerts when suspicious activity is detected.",
  },
  {
    title: "Smart Plant Monitoring System",
    sensors: ["Soil Moisture Sensor", "DHT11 Temperature/Humidity Sensor", "LDR Light Sensor"],
    components: "Water pump, relay, LED, LCD",
    description:
      "Monitors plant soil moisture, room temperature, humidity, and light level to help decide when the plant needs water or better lighting.",
  },
  {
    title: "Automatic Parking Assistant",
    sensors: ["Ultrasonic Sensor", "IR Sensor", "LDR Light Sensor"],
    components: "Buzzer, LED indicators, LCD",
    description:
      "Helps detect vehicle distance, parking slot availability, and lighting condition for a simple smart parking guide system.",
  },
  {
    title: "Smart Fire and Gas Safety Alarm",
    sensors: ["Flame Sensor", "MQ-2 Gas/Smoke Sensor", "DHT11 Temperature Sensor"],
    components: "Buzzer, red LED, exhaust fan, LCD",
    description:
      "Detects flame, smoke or gas leakage, and high temperature, then warns users using lights, sound, and display messages.",
  },
  {
    title: "Smart Trash Bin",
    sensors: ["Ultrasonic Sensor", "PIR Motion Sensor", "IR Sensor"],
    components: "Servo motor, buzzer, LED, LCD",
    description:
      "Automatically opens the bin when a person is nearby, detects trash level, and indicates if the bin is already full.",
  },
  {
    title: "Weather Monitoring Station",
    sensors: ["DHT11 Temperature/Humidity Sensor", "Rain Sensor", "LDR Light Sensor"],
    components: "LCD, LED indicators, buzzer",
    description:
      "Displays temperature, humidity, rain status, and light level to demonstrate a basic IoT weather information system.",
  },
  {
    title: "Smart Classroom Comfort Monitor",
    sensors: ["DHT11 Temperature/Humidity Sensor", "Sound Sensor", "LDR Light Sensor"],
    components: "LCD, LED, buzzer, fan",
    description:
      "Checks room comfort by monitoring heat, humidity, noise level, and lighting, then alerts when the classroom is too noisy, dark, or hot.",
  },
  {
    title: "Flood Warning System",
    sensors: ["Water Level Sensor", "Rain Sensor", "Ultrasonic Sensor"],
    components: "Buzzer, LED, LCD",
    description:
      "Detects rainfall, rising water level, and distance from water surface to provide early flood warning alerts.",
  },
  {
    title: "Smart Street Light System",
    sensors: ["LDR Light Sensor", "PIR Motion Sensor", "IR Sensor"],
    components: "LED street lights, relay, buzzer",
    description:
      "Turns lights on when it is dark and increases brightness or activates lights when motion or vehicles are detected.",
  },
  {
    title: "Health Monitoring Prototype",
    sensors: ["Pulse Sensor", "Temperature Sensor", "Sound Sensor"],
    components: "LCD, buzzer, LED indicators",
    description:
      "Monitors basic body temperature, pulse reading, and sound input for a simple health or emergency alert demonstration.",
  },
  {
    title: "Smart Door Access System",
    sensors: ["RFID Sensor", "PIR Motion Sensor", "Ultrasonic Sensor"],
    components: "Servo lock, buzzer, LED, LCD",
    description:
      "Controls door access using RFID, detects someone near the door, and measures distance for automated door or lock behavior.",
  },
  {
    title: "Food Storage Monitoring System",
    sensors: ["DHT11 Temperature/Humidity Sensor", "Gas Sensor", "LDR Light Sensor"],
    components: "LCD, buzzer, LED, fan",
    description:
      "Monitors storage temperature, humidity, gas/smell level, and light exposure to help detect poor food storage conditions.",
  },
];

async function seedInitialGroupsIfNeeded(existingGroups: Group[]) {
  if (existingGroups.length > 0) return;

  await Promise.all(
    initialGroups.map((group) => setDoc(doc(db, "finalProjectGroups", String(group.id)), group))
  );
}

function Header({
  page,
  setPage,
  isAdmin,
  canShowAdmin,
}: {
  page: "user" | "admin";
  setPage: (page: "user" | "admin") => void;
  isAdmin: boolean;
  canShowAdmin: boolean;
}) {
  return (
    <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <button onClick={() => setPage("user")} className="flex min-w-0 items-center gap-3 text-left">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-slate-950 text-white shadow-lg sm:h-11 sm:w-11">
            <MiniIcon label="⚙️" className="h-6 w-6 text-lg" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-500 sm:text-sm">BSIT 3B DAY</p>
            <h1 className="truncate text-sm font-black text-slate-950 sm:text-xl">Final Project Guidelines</h1>
          </div>
        </button>

        <nav className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            variant={page === "user" ? "default" : "outline"}
            onClick={() => setPage("user")}
            className="rounded-xl px-3 text-xs sm:px-4 sm:text-sm"
          >
            Guidelines
          </Button>

          {canShowAdmin && (
            <Button
              variant={page === "admin" ? "default" : "outline"}
              onClick={() => setPage("admin")}
              className="rounded-xl px-3 text-xs sm:px-4 sm:text-sm"
            >
              {isAdmin ? (
                <MiniIcon label="✓" className="mr-1 h-4 w-4 sm:mr-2" />
              ) : (
                <MiniIcon label="🔒" className="mr-1 h-4 w-4 sm:mr-2" />
              )}
              Admin
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-5 text-white shadow-2xl sm:rounded-[2rem] sm:p-10">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative max-w-4xl"
      >
        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-cyan-100 sm:mb-5 sm:px-4 sm:text-sm">
          <MiniIcon label="📘" className="h-4 w-4 shrink-0" />
          <span className="break-words">
            AP-5 - Technology and the Application of the Internet of Things
          </span>
        </div>

        <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Final Project Guidelines and Requirements
        </h2>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200 sm:mt-5 sm:text-lg sm:leading-8">
          The final project will be made using Arduino with different types of components and sensors. Each group must build,
          record, and present a clean and working IoT-related project.
        </p>
      </motion.div>
    </section>
  );
}

function InfoCards() {
  const cards = [
    {
      icon: "⚙️",
      title: "Project Overview",
      text: "Create an Arduino project using different components and sensors.",
    },
    {
      icon: "✅",
      title: "Project Requirement",
      text: "Use Arduino, at least 3 combined sensors, breadboard, and other allowed components.",
    },
    {
      icon: "🎥",
      title: "Todo",
      text: "Use TinkerCad as your editor. Keep all components visible, code clean, and component placement organized.",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.title} className="rounded-3xl border-slate-200 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100">
              <MiniIcon label={card.icon} className="h-6 w-6 text-xl text-slate-900" />
            </div>
            <h3 className="text-lg font-black text-slate-950">{card.title}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">{card.text}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function GroupCard({
  group,
  onVideoChange,
  editable = true,
}: {
  group: Group;
  onVideoChange?: (groupId: number, link: string) => void;
  editable?: boolean;
}) {
  const leader = group.members.find((member) => member.role === "Leader");
  const assistant = group.members.find((member) => member.role === "Assistant Leader");

  return (
    <Card className="overflow-hidden rounded-3xl border-slate-200 shadow-md transition hover:shadow-xl">
      <CardContent className="p-0">
        <div className="border-b bg-gradient-to-r from-slate-50 to-cyan-50 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-black text-slate-950 sm:text-2xl">Group {group.id}</h3>
            <MiniIcon label="👥" className="h-6 w-6 text-lg text-slate-400" />
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
              Leader: {leader?.name || "Not set"}
            </span>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
              Assistant: {assistant?.name || "Not set"}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="grid gap-2">
            {group.members.map((member) => (
              <div key={member.name} className="rounded-2xl border bg-white px-3 py-3 sm:px-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <span className="break-words font-semibold text-slate-800">{member.name}</span>
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                      member.role === "Leader"
                        ? "bg-emerald-100 text-emerald-700"
                        : member.role === "Assistant Leader"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {member.role}
                  </span>
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-500">Individual Grade</p>

                  {member.individualGrade ? (
                    <>
                      <p className="mt-1 text-2xl font-black text-slate-950">
                        {member.individualGrade}
                        <span className="text-sm text-slate-500"> / 100</span>
                      </p>
                      {member.individualFeedback && (
                        <p className="mt-2 break-words text-xs leading-5 text-slate-600">{member.individualFeedback}</p>
                      )}
                    </>
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-slate-400">No individual grade posted yet.</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border bg-slate-50 p-4">
            <label className="mb-2 flex items-center gap-2 text-sm font-black text-slate-700">
              <MiniIcon label="🎥" className="h-4 w-4" /> Video Presentation Link
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={group.videoLink}
                onChange={(event) => onVideoChange?.(group.id, event.target.value)}
                disabled={!editable}
                placeholder="Paste TinkerCad/video presentation link here"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-500 disabled:cursor-not-allowed disabled:bg-slate-100"
              />

              {group.videoLink && (
                <a
                  href={group.videoLink}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-12 w-full place-items-center rounded-xl bg-slate-950 text-white sm:w-12"
                  title="Open link"
                >
                  <MiniIcon label="↗" className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border bg-white p-4 shadow-sm">
            <p className="text-sm font-black text-slate-700">Group Grade</p>

            {group.grade ? (
              <div className="mt-2">
                <p className="text-3xl font-black text-slate-950 sm:text-4xl">
                  {group.grade}
                  <span className="text-base text-slate-500 sm:text-lg"> / 100</span>
                </p>

                {group.feedback && (
                  <p className="mt-2 break-words rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                    {group.feedback}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm font-semibold text-slate-400">No grade posted yet.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CriteriaTable({ title, rows }: { title: string; rows: CriteriaRow[] }) {
  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm">
      <CardContent className="p-0">
        <div className="border-b bg-gradient-to-r from-slate-50 to-cyan-50 p-4 sm:p-5">
          <h3 className="text-xl font-black text-slate-950 sm:text-2xl">{title}</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b bg-white text-sm uppercase tracking-wide text-slate-500">
                <th className="p-4">Criteria</th>
                <th className="p-4">Description</th>
                <th className="p-4 text-right">Points</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.criteria}
                  className={`border-b last:border-b-0 ${row.criteria === "Total" ? "bg-slate-950 text-white" : "bg-white"}`}
                >
                  <td className="p-4 font-bold">{row.criteria}</td>
                  <td className="p-4 text-sm leading-6 opacity-85">{row.description || "—"}</td>
                  <td className="p-4 text-right text-lg font-black">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function FinalRequirements() {
  const requirements = [
    "Arduino Project",
    "Minimum of 3 sensors combined",
    "Video recording for presentation",
    "Code submission",
    "Each member should present a part of the Arduino project",
  ];

  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <h3 className="text-2xl font-black text-slate-950">Final Project Requirements</h3>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {requirements.map((requirement) => (
            <div key={requirement} className="rounded-2xl border bg-slate-50 p-4 text-sm font-bold leading-6 text-slate-700">
              {requirement}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function SampleProjectIdeas() {
  return (
    <section className="space-y-4">
      <div className="rounded-3xl border bg-white p-5 shadow-sm sm:p-6">
        <p className="font-bold uppercase tracking-wide text-slate-500">Project Ideas</p>
        <h2 className="text-2xl font-black text-slate-950 sm:text-3xl">Sample Arduino Projects with 3 Combined Sensors</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
          These are sample project ideas only. Groups may choose one, modify it, or create their own Arduino project as long as it uses at least 3 sensors.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sampleProjects.map((project, index) => (
          <Card key={project.title} className="rounded-3xl border-slate-200 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
            <CardContent className="p-5 sm:p-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-black text-cyan-700">Sample {index + 1}</p>
                  <h3 className="mt-1 break-words text-lg font-black leading-tight text-slate-950 sm:text-xl">{project.title}</h3>
                </div>
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-950 text-white">⚙️</div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-slate-500">Sensors Used</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {project.sensors.map((sensor) => (
                      <span key={sensor} className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700">
                        {sensor}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-500">Other Components</p>
                  <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">{project.components}</p>
                </div>

                <p className="text-sm leading-7 text-slate-600">{project.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function UserPage({
  groups,
  updateVideoLink,
}: {
  groups: Group[];
  updateVideoLink: (groupId: number, link: string) => void;
}) {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-3 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
      <Hero />
      <InfoCards />
      <FinalRequirements />
      <SampleProjectIdeas />

      <section className="space-y-4">
        <div className="rounded-3xl border bg-white p-5 shadow-sm sm:p-6">
          <p className="font-bold uppercase tracking-wide text-slate-500">Grouping</p>
          <h2 className="text-2xl font-black text-slate-950 sm:text-3xl">Student Groups and Presentation Links</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
            Each group can paste their video presentation link below. Grades will appear here once checked by the admin.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} onVideoChange={updateVideoLink} />
          ))}
        </div>
      </section>

      <section className="grid gap-6">
        <CriteriaTable title="Criteria for Arduino Project" rows={projectCriteria} />
        <CriteriaTable title="Criteria for Individual Presentation" rows={individualCriteria} />
      </section>
    </main>
  );
}

function LoginGate({ onLogin }: { onLogin: () => void }) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();

    if (passcode === ADMIN_PASSCODE) {
      localStorage.setItem("final-project-admin", "true");
      onLogin();
      return;
    }

    setError("Incorrect admin passcode.");
  }

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-lg place-items-center px-3 py-10 sm:px-4">
      <Card className="w-full rounded-3xl border-slate-200 shadow-xl">
        <CardContent className="p-6 sm:p-8">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-slate-950 text-white">
            <MiniIcon label="🔒" className="h-7 w-7 text-2xl" />
          </div>

          <h2 className="text-center text-2xl font-black text-slate-950 sm:text-3xl">Admin Access</h2>
          <p className="mt-2 text-center text-sm leading-7 text-slate-600 sm:text-base">
            Enter the admin passcode to manage group leaders and assistant leaders.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <input
              type="password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              placeholder="Admin passcode"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-600"
            />

            {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

            <Button type="submit" className="w-full rounded-2xl py-6 text-base font-bold">
              Login as Admin
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-400">Default passcode in this demo: admin123</p>
        </CardContent>
      </Card>
    </main>
  );
}

function AdminPage({
  groups,
  isAdmin,
  setIsAdmin,
}: {
  groups: Group[];
  isAdmin: boolean;
  setIsAdmin: (value: boolean) => void;
}) {
  const [savedMessage, setSavedMessage] = useState("");

  const stats = useMemo(() => {
    const members = groups.reduce((sum, group) => sum + group.members.length, 0);
    const completedLinks = groups.filter((group) => group.videoLink.trim()).length;
    const gradedGroups = groups.filter((group) => group.grade.trim()).length;

    return { groups: groups.length, members, completedLinks, gradedGroups };
  }, [groups]);

  if (!isAdmin) return <LoginGate onLogin={() => setIsAdmin(true)} />;

  async function updateRole(groupId: number, memberName: string, role: MemberRole) {
    const group = groups.find((item) => item.id === groupId);
    if (!group) return;

    const nextMembers = group.members.map((member) => {
      let nextRole = member.role;

      if (role === "Leader" && member.role === "Leader") nextRole = "Member";
      if (role === "Assistant Leader" && member.role === "Assistant Leader") nextRole = "Member";
      if (member.name === memberName) nextRole = role;

      return { ...member, role: nextRole };
    });

    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      members: nextMembers,
    });
  }

  async function resetGroupRoles(groupId: number) {
    const group = groups.find((item) => item.id === groupId);
    if (!group) return;

    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      members: group.members.map((member) => ({ ...member, role: "Member" })),
    });
  }

  async function updateVideoLink(groupId: number, link: string) {
    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      videoLink: link,
    });
  }

  async function updateGrade(groupId: number, grade: string) {
    const cleanGrade = grade.replace(/[^0-9.]/g, "");
    const gradeNumber = Number(cleanGrade);

    if (cleanGrade && (gradeNumber < 0 || gradeNumber > 100)) return;

    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      grade: cleanGrade,
    });
  }

  async function updateFeedback(groupId: number, feedback: string) {
    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      feedback,
    });
  }

  async function updateIndividualGrade(groupId: number, memberName: string, grade: string) {
    const group = groups.find((item) => item.id === groupId);
    if (!group) return;

    const cleanGrade = grade.replace(/[^0-9.]/g, "");
    const gradeNumber = Number(cleanGrade);

    if (cleanGrade && (gradeNumber < 0 || gradeNumber > 100)) return;

    const nextMembers = group.members.map((member) =>
      member.name === memberName ? { ...member, individualGrade: cleanGrade } : member
    );

    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      members: nextMembers,
    });
  }

  async function updateIndividualFeedback(groupId: number, memberName: string, feedback: string) {
    const group = groups.find((item) => item.id === groupId);
    if (!group) return;

    const nextMembers = group.members.map((member) =>
      member.name === memberName ? { ...member, individualFeedback: feedback } : member
    );

    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      members: nextMembers,
    });
  }

  function save() {
    setSavedMessage("Changes are automatically saved to Firebase.");
    window.setTimeout(() => setSavedMessage(""), 2200);
  }

  function logout() {
    localStorage.removeItem("final-project-admin");
    setIsAdmin(false);
    window.location.href = window.location.origin;
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="rounded-3xl bg-slate-950 p-5 text-white shadow-2xl sm:rounded-[2rem] sm:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="font-bold uppercase tracking-wide text-cyan-200">Admin Dashboard</p>
            <h2 className="mt-1 text-3xl font-black sm:text-4xl">Manage Groups</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Set one leader and one assistant leader per group. Review links, add grades, and post remarks.
            </p>
          </div>

          <div className="grid gap-2 sm:flex sm:flex-wrap">
            <Button onClick={save} className="rounded-2xl bg-white text-slate-950 hover:bg-slate-100">
              <MiniIcon label="💾" className="mr-2 h-4 w-4" /> Save Changes
            </Button>

            <Button
              onClick={logout}
              variant="outline"
              className="rounded-2xl border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <MiniIcon label="↩" className="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </section>

      {savedMessage && <div className="rounded-2xl bg-emerald-50 px-5 py-4 font-bold text-emerald-700">{savedMessage}</div>}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-3xl">
          <CardContent className="p-5 sm:p-6">
            <p className="text-sm font-bold text-slate-500">Total Groups</p>
            <p className="mt-2 text-3xl font-black sm:text-4xl">{stats.groups}</p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="p-5 sm:p-6">
            <p className="text-sm font-bold text-slate-500">Total Members</p>
            <p className="mt-2 text-3xl font-black sm:text-4xl">{stats.members}</p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="p-5 sm:p-6">
            <p className="text-sm font-bold text-slate-500">Submitted Links</p>
            <p className="mt-2 text-3xl font-black sm:text-4xl">
              {stats.completedLinks}/{stats.groups}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="p-5 sm:p-6">
            <p className="text-sm font-bold text-slate-500">Graded Groups</p>
            <p className="mt-2 text-3xl font-black sm:text-4xl">
              {stats.gradedGroups}/{stats.groups}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        {groups.map((group) => (
          <Card key={group.id} className="rounded-3xl border-slate-200 shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-xl font-black text-slate-950 sm:text-2xl">Group {group.id}</h3>

                <Button variant="outline" onClick={() => resetGroupRoles(group.id)} className="rounded-xl">
                  Reset Roles
                </Button>
              </div>

              <div className="space-y-3">
                {group.members.map((member) => (
                  <div key={member.name} className="rounded-2xl border bg-slate-50 p-4">
                    <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="break-words font-black text-slate-900">{member.name}</p>
                        <p className="text-sm font-semibold text-slate-500">Current role: {member.role}</p>
                      </div>

                      <select
                        value={member.role}
                        onChange={(event) => updateRole(group.id, member.name, event.target.value as MemberRole)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-slate-500 sm:w-auto"
                      >
                        <option value="Member">Member</option>
                        <option value="Leader">Leader</option>
                        <option value="Assistant Leader">Assistant Leader</option>
                      </select>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-[160px_1fr]">
                      <div>
                        <label className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                          Individual Grade
                        </label>
                        <input
                          value={member.individualGrade || ""}
                          onChange={(event) => updateIndividualGrade(group.id, member.name, event.target.value)}
                          placeholder="0 - 100"
                          inputMode="decimal"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                          Individual Feedback
                        </label>
                        <input
                          value={member.individualFeedback || ""}
                          onChange={(event) => updateIndividualFeedback(group.id, member.name, event.target.value)}
                          placeholder="Optional individual remarks"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border bg-white p-4">
                <label className="mb-2 block text-sm font-black text-slate-700">Video Link</label>
                <input
                  value={group.videoLink}
                  onChange={(event) => updateVideoLink(group.id, event.target.value)}
                  placeholder="Paste or edit group video link"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500"
                />
              </div>

              <div className="mt-4 grid gap-4 rounded-2xl border bg-white p-4 sm:grid-cols-[180px_1fr]">
                <div>
                  <label className="mb-2 block text-sm font-black text-slate-700">Group Grade</label>
                  <input
                    value={group.grade}
                    onChange={(event) => updateGrade(group.id, event.target.value)}
                    placeholder="0 - 100"
                    inputMode="decimal"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-black text-slate-700">Feedback / Remarks</label>
                  <input
                    value={group.feedback}
                    onChange={(event) => updateFeedback(group.id, event.target.value)}
                    placeholder="Optional feedback shown to students"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState<"user" | "admin">("user");
  const [groups, setGroups] = useState<Group[]>(initialGroups);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [firebaseError, setFirebaseError] = useState("");
  const [canShowAdmin, setCanShowAdmin] = useState(false);

  useEffect(() => {
    const adminIsLoggedIn = localStorage.getItem("final-project-admin") === "true";
    const adminQueryEnabled = new URLSearchParams(window.location.search).get("admin") === "true";

    setIsAdmin(adminIsLoggedIn);
    setCanShowAdmin(adminQueryEnabled);

    if (adminQueryEnabled) setPage("admin");

    const missingFirebaseConfig = Object.entries(firebaseConfig).filter(([, value]) => !value);

    if (missingFirebaseConfig.length > 0) {
      setFirebaseError(
        `Missing Firebase environment values: ${missingFirebaseConfig.map(([key]) => key).join(", ")}. Check your .env file.`
      );
      setLoading(false);
      return;
    }

    const groupsQuery = query(groupsCollection, orderBy("id", "asc"));

    const unsubscribe = onSnapshot(
      groupsQuery,
      async (snapshot) => {
        try {
          const firebaseGroups = snapshot.docs.map((item) => item.data() as Group);

          if (firebaseGroups.length === 0) {
            await seedInitialGroupsIfNeeded(firebaseGroups);
            setLoading(false);
            return;
          }

          setGroups(firebaseGroups);
          setLoading(false);
        } catch (error) {
          setFirebaseError(error instanceof Error ? error.message : "Unknown Firebase error.");
          setLoading(false);
        }
      },
      (error) => {
        setFirebaseError(error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function updateVideoLink(groupId: number, link: string) {
    await updateDoc(doc(db, "finalProjectGroups", String(groupId)), {
      videoLink: link,
    });
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 px-4 text-center text-slate-950">
        <div>
          <div className="mx-auto mb-4 grid h-16 w-16 animate-pulse place-items-center rounded-3xl bg-slate-950 text-2xl text-white">
            ⚙️
          </div>
          <h1 className="text-2xl font-black">Loading Final Project Guidelines...</h1>
          <p className="mt-2 text-slate-500">Connecting to Firebase.</p>
        </div>
      </div>
    );
  }

  if (firebaseError) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 px-3 text-slate-950 sm:px-4">
        <div className="max-w-2xl rounded-3xl border bg-white p-5 shadow-xl sm:p-8">
          <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-100 text-2xl">⚠️</div>
          <h1 className="text-2xl font-black sm:text-3xl">Firebase connection problem</h1>

          <p className="mt-3 break-words rounded-2xl bg-red-50 p-4 text-sm font-semibold leading-6 text-red-700">
            {firebaseError}
          </p>

          <div className="mt-5 space-y-2 text-sm leading-6 text-slate-600">
            <p>Check that your .env file exists in the project root, not inside src.</p>
            <p>After editing .env, stop the dev server and run npm run dev again.</p>
            <p>Also make sure Firestore Database is created and your Firestore rules allow read/write during testing.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100 text-slate-950">
      <Header page={page} setPage={setPage} isAdmin={isAdmin} canShowAdmin={canShowAdmin} />

      {page === "admin" && canShowAdmin ? (
        <AdminPage groups={groups} isAdmin={isAdmin} setIsAdmin={setIsAdmin} />
      ) : (
        <UserPage groups={groups} updateVideoLink={updateVideoLink} />
      )}
    </div>
  );
}