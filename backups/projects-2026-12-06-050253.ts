export type Project = {
  id: string;
  title: string;
  /** Matches a category id in data/categories.ts */
  category: string;
  year: number;
  client: string;
  role: string;
  tools: string[];
  duration: string;
  description: string;
  /** Empty until real footage is uploaded — the player shows a placeholder. */
  videoUrl: string;
  /** Empty until real stills exist — cards fall back to a gradient. */
  thumbnail: string;
  featured?: boolean;
  /** Per-project hover accent: glow, timecode, arrow. */
  accentColor: string;
  /** 90% of the work is 9:16 — vertical is the default. */
  orientation: "vertical" | "horizontal";
  /** Credits shown as badges. `edited` defaults to true when omitted. */
  filmed?: boolean;
  directed?: boolean;
  edited?: boolean;
  /** Free-form keywords (search, AI suggestions). */
  tags?: string[];
  /** Whether `thumbnail` was grabbed from the video or uploaded by hand. */
  thumbnailSource?: "auto" | "manual";
  /** ISO timestamp, set by the admin when the project is created. */
  createdAt?: string;
  /** Sprint 13: the hero logo (data/hero-config.ts → logos.items[].id) this project belongs to. */
  brandId?: string;
};

export type ProjectCredits = { filmed: boolean; directed: boolean; edited: boolean };

/** Resolved credits with defaults applied (edited unless explicitly false). */
export function projectCredits(p: Pick<Project, "filmed" | "directed" | "edited">): ProjectCredits {
  return { filmed: Boolean(p.filmed), directed: Boolean(p.directed), edited: p.edited !== false };
}

export const projects: Project[] = [
  {
    id: "twist-unofficial",
    accentColor: "#e7fe55",
    orientation: "horizontal",
    title: "TWIST (UNOFFICIAL)",
    category: "ai",
    year: 2026,
    client: "TWIST",
    role: "AI Director, Editor",
    tools: ["HIGGSFIELD"],
    duration: "01:02",
    description: "",
    videoUrl:
      "https://res.cloudinary.com/gnstqf5t/video/upload/v1790767671/q9n1asudfeuqslxakb9z.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696359050-7963rh8oipbs.jpg",
    featured: true,
    filmed: true,
    directed: true,
    edited: true,
    tags: ["twist", "unofficial", "lifestyle", "video"],
    thumbnailSource: "manual",
  },
  {
    id: "rz-lexus-copy",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "RZ-LEXUS",
    category: "automotive",
    year: 2026,
    client: "LEXUS",
    role: "Editor",
    tools: ["HIGGSFIELD", "Premiere Pro", "After Effects"],
    duration: "00:18",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792620417377-y8v0z0998y3i.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696371907-o0f00nti3qow.jpg",
    filmed: false,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-02T01:33:46.163Z",
  },
  {
    id: "gad",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "GAD",
    category: "restaurants",
    year: 2026,
    client: "GAD RESTAURANT",
    brandId: "vantablack",
    role: "Editor+DIRECTING+SHOOTING",
    tools: ["Premiere Pro"],
    duration: "00:28",
    description: "",
    videoUrl:
      "https://res.cloudinary.com/gnstqf5t/video/upload/v1790767326/fevtvnuij6xh1lgtx0h6.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696379584-boos5c1e88qa.jpg",
    featured: true,
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
  },
  {
    id: "downtown-mall-marathon",
    accentColor: "#e7fe55",
    orientation: "horizontal",
    title: "DOWNTOWN MALL MARATHON",
    category: "sports",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: ["Premiere Pro"],
    duration: "01:42",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792622110245-i915hxfhza2y.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696388706-ifve6vrdnuev.jpg",
    featured: true,
    filmed: false,
    directed: false,
    edited: true,
    tags: ["downtown", "mall", "marathon"],
    thumbnailSource: "manual",
    createdAt: "2026-09-30T14:40:16.046Z",
  },
  {
    id: "ama-sushi",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "AMA SUSHI X DOWNTOWN MALL",
    category: "restaurants",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: ["Premiere Pro-Aftereffects"],
    duration: "00:17",
    description: "",
    videoUrl:
      "https://res.cloudinary.com/gnstqf5t/video/upload/v1790709851/wt2bfjipongwj31frmph.mp4",
    thumbnail:
      "https://res.cloudinary.com/gnstqf5t/video/upload/q_auto,f_auto,w_450,h_800,c_fill,so_1/wt2bfjipongwj31frmph.jpg",
    featured: true,
    filmed: true,
    directed: false,
    edited: true,
  },
  {
    id: "lush-mood",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "LUSH MOOD",
    category: "restaurants",
    year: 2026,
    client: "LUSH MOOD RESTAURANTS AND CAFE",
    role: "Editor",
    tools: [],
    duration: "00:19",
    description: "",
    videoUrl:
      "https://res.cloudinary.com/gnstqf5t/video/upload/v1790767481/ywy46evz68uqpfjrwmyx.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696397328-1omm3avjsr6o.jpg",
    featured: true,
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
  },
  {
    id: "al-ahly-vs-miami-one-world-tours",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "AL AHLY VS MIAMI (ONE WORLD TOURS)",
    category: "sports",
    year: 2026,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: ["Premiere Pro"],
    duration: "00:32",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792620840835-v970h3e34lqr.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696501968-fwlkwwxhxb2j.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-02T01:40:48.063Z",
  },
  {
    id: "2025-recap-one-world-tours",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "2025 RECAP ONE WORLD TOURS",
    category: "tours",
    year: 2025,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: ["Premiere Pro", "After Effects"],
    duration: "00:55",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792620969630-omcx1czjinss.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696411761-ry32ila1tw4a.jpg",
    filmed: false,
    directed: true,
    edited: true,
    tags: ["recap", "world", "tours"],
    thumbnailSource: "manual",
    createdAt: "2026-10-02T01:41:14.030Z",
  },
  {
    id: "frogz-edition",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "FROGZ EDITION",
    category: "ai",
    year: 2025,
    client: "FROGZ ADVERTISING AGENCY",
    role: "AI Director, Editor",
    tools: ["Runway"],
    duration: "00:32",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792872476392-32ik9u5yh2dy.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696420587-vlasv3vmq647.jpg",
    featured: true,
    filmed: false,
    directed: true,
    edited: true,
    tags: ["frogz", "edition", "ai", "video"],
    thumbnailSource: "manual",
    createdAt: "2026-10-06T11:51:06.809Z",
  },
  {
    id: "black-friday-in-downtown-mall",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "BLACK FRIDAY IN DOWNTOWN MALL",
    category: "corporate",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: ["Premiere Pro", "After Effects"],
    duration: "00:09",
    description: "",
    videoUrl:
      "https://ugluqj98dbjzamqi.public.blob.vercel-storage.com/videos/1791288011776-63240552-62dd-41b6-871b-f642d30a957a.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1792625146392-kj2f6n6eqeu7.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "auto",
    createdAt: "2026-10-06T11:58:30.947Z",
  },
  {
    id: "waw-designs",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "WAW DESIGNS",
    category: "furniture",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: ["Premiere Pro"],
    duration: "00:30",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792621657970-geka2tcfhtrq.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696193268-00bzxwfvkrr9.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-06T13:53:39.404Z",
  },
  {
    id: "downtown-mall",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "DOWNTOWN MALL",
    category: "corporate",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:36",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792872535189-ifp0aodfg9wn.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696429191-kynmo0xflllg.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-06T14:00:28.404Z",
  },
  {
    id: "tagoury-house",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "TAGOURY HOUSE",
    category: "furniture",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:31",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792854590506-b14lm452alw9.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696438746-l6b03gus5y5o.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-06T14:03:38.656Z",
  },
  {
    id: "ariika",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "ARIIKA",
    category: "furniture",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "",
    tools: ["Premiere Pro"],
    duration: "00:36",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1791330938180-hmui87lx6h5i.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696447260-jzgc5hf50x5j.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-07T00:01:09.194Z",
  },
  {
    id: "one-world-tours",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "ONE WORLD TOURS",
    category: "tours",
    year: 2025,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: [],
    duration: "00:34",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1791331499669-x66u5298e2dl.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696456358-qtw8kpcfu3mv.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-07T00:07:13.541Z",
  },
  {
    id: "tokyo-x-one-world-tours",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "TOKYO X ONE WORLD TOURS",
    category: "tours",
    year: 2025,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: [],
    duration: "00:31",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1791331667567-938fxcdz1w9e.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696464991-iuiulw7ijv7m.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-07T00:09:17.518Z",
  },
  {
    id: "2024-recap-one-world-tours",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "2024 RECAP ONE WORLD TOURS",
    category: "tours",
    year: 2024,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: ["Premiere Pro", "After Effects"],
    duration: "01:03",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1791331942618-ee50815c4msv.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696474337-o1ms8jk876ev.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-07T00:16:45.892Z",
  },
  {
    id: "d-store",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "D store",
    category: "fashion",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: ["Premiere Pro"],
    duration: "00:45",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792621795994-87f30afrteo1.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696483214-qoxtzqufgizt.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-21T22:31:33.577Z",
  },
  {
    id: "mint-x-riseup",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "MINT x RISEUP",
    category: "reels",
    year: 2025,
    client: "MINT-EGBANK",
    role: "Editor",
    tools: ["Premiere Pro"],
    duration: "00:23",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792853356686-kbrj7z3h45r3.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696510060-tgwdv78dmnih.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T14:50:38.587Z",
  },
  {
    id: "nespresso",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "nespresso",
    category: "reels",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:45",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792854292464-579rxx13vqy1.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696519727-97rsqor9143n.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T15:06:19.695Z",
  },
  {
    id: "noun-furniture",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "NOUN FURNITURE",
    category: "furniture",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:30",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792854505233-8ggz2jvtkjza.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696526183-hke198av2tt6.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T15:09:31.482Z",
  },
  {
    id: "motorsports-festival",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "motorsports festival",
    category: "sports",
    year: 2023,
    client: "REDBULL UAE",
    role: "Editor",
    tools: [],
    duration: "00:56",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792870957682-gj0rk3dcijon.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696533503-kx33jy2twzrz.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:44:52.558Z",
  },
  {
    id: "nevermind",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "Nevermind",
    category: "restaurants",
    year: 2023,
    client: "Nevermind Burger",
    role: "Editor",
    tools: [],
    duration: "00:24",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871117790-0hiiq4985td3.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696540729-7owgf71dqk99.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:46:11.274Z",
  },
  {
    id: "2023-recap-one-world-tours",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "2023 RECAP ONE WORLD TOURS",
    category: "tours",
    year: 2026,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: [],
    duration: "01:00",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871211354-yljtmuq73xcs.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696548107-d6yaqecomii4.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:48:35.098Z",
  },
  {
    id: "china",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "CHINA",
    category: "tours",
    year: 2023,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: [],
    duration: "00:47",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871333214-rgvkyw2trz17.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696555408-uudrfi6knfm5.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:49:34.750Z",
  },
  {
    id: "redbull",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "REDBULL",
    category: "sports",
    year: 2022,
    client: "REDBULL EG",
    role: "Editor",
    tools: [],
    duration: "01:23",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871410726-9yno0r911vk9.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696567012-0r8xk81o063z.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:51:56.964Z",
  },
  {
    id: "qadya004-recap",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "Qadya004-recap",
    category: "sports",
    year: 2023,
    client: "QADYA",
    role: "Editor",
    tools: [],
    duration: "00:41",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871559675-mv868tbztf2j.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696574471-fdonfippj4ac.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:54:22.358Z",
  },
  {
    id: "qadya-005",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "qadya 005",
    category: "sports",
    year: 2024,
    client: "QADYA",
    role: "Editor",
    tools: [],
    duration: "00:48",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871679308-0h1mb13ktydy.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696582081-p97r9mive69o.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T19:56:24.717Z",
  },
  {
    id: "tokyo",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "TOKYO",
    category: "tours",
    year: 2025,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: [],
    duration: "00:31",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871815196-avjgtc50ta9h.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1792871878173-4yu3fntr3p3j.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "auto",
    createdAt: "2026-10-24T19:58:06.634Z",
  },
  {
    id: "qadya",
    accentColor: "#e7fe55",
    orientation: "horizontal",
    title: "QADYA",
    category: "sports",
    year: 2025,
    client: "QADYA",
    role: "Editor",
    tools: [],
    duration: "01:22",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792871977254-ubisuylvrb22.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696589031-m42n9bsrkdvr.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T20:01:31.100Z",
  },
  {
    id: "ibiza",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "IBIZA",
    category: "tours",
    year: 2025,
    client: "ONE WORLD TOURS",
    role: "Editor",
    tools: [],
    duration: "00:27",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792872114075-0ifnkn7hj7s1.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1792872223449-y3kibq4v5llp.jpg",
    filmed: true,
    directed: false,
    edited: true,
    thumbnailSource: "auto",
    createdAt: "2026-10-24T20:03:49.467Z",
  },
  {
    id: "nissan-qashqai",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "Nissan Qashqai",
    category: "automotive",
    year: 2025,
    client: "Nissan",
    role: "Editor",
    tools: [],
    duration: "00:22",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792872315066-hudc338sfe80.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696597139-po43uw56latp.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T20:06:56.379Z",
  },
  {
    id: "burberry",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "BURBERRY",
    category: "fashion",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:42",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792872629370-yx025xeknnsk.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696605005-s6bperolmgvw.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T20:12:06.775Z",
  },
  {
    id: "black-friday",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "BLACK FRIDAY",
    category: "corporate",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "01:00",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1792872743603-bi6h69kkae5k.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696612500-odmvoe00l8gx.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-24T20:13:12.465Z",
  },
  {
    id: "blend",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "BLEND",
    category: "furniture",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:30",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793019163200-qelworx0wkpx.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696621487-pssy79v2rspy.jpg",
    filmed: false,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T12:53:46.636Z",
  },
  {
    id: "flore",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "FLORE",
    category: "fashion",
    year: 2025,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:50",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793019254026-7hii6rs0eb02.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696628874-1tfaeroavvls.jpg",
    filmed: true,
    directed: false,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T12:54:43.992Z",
  },
  {
    id: "ramadan-campaign-downtown",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "RAMADAN CAMPAIGN-DOWNTOWN",
    category: "corporate",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:36",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793019304581-6bx38ci6ffbo.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696635873-h1ohbz82ijvv.jpg",
    featured: true,
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T12:56:09.383Z",
  },
  {
    id: "naga-homme",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "NAGA HOMME",
    category: "fashion",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:46",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793019678819-4hwe9jxqay0u.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696643835-v8petnvrm2vg.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T13:03:05.112Z",
  },
  {
    id: "waste-your-time-in-downtown",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "WASTE YOUR TIME IN DOWNTOWN",
    category: "corporate",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:55",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793019806802-x5xss89rgpym.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696651138-5mmpqpwd4tqn.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T13:04:57.473Z",
  },
  {
    id: "adidas",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "ADIDAS",
    category: "fashion",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:40",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793021048363-z670thheiflh.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696658544-sxbqnfgyuvm1.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T13:24:42.604Z",
  },
  {
    id: "orangesquare",
    accentColor: "#e7fe55",
    orientation: "vertical",
    title: "ORANGESQUARE",
    category: "fashion",
    year: 2026,
    client: "DOWNTOWN MALL",
    role: "Editor",
    tools: [],
    duration: "00:40",
    description: "",
    videoUrl:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/videos/1793021098738-eq7t8ehpn38b.mp4",
    thumbnail:
      "https://3skrino-b2-proxy.abdoashraf2k.workers.dev/thumbnails/1795696665293-tskj1v0vzbhf.jpg",
    filmed: true,
    directed: true,
    edited: true,
    thumbnailSource: "manual",
    createdAt: "2026-10-26T13:27:33.840Z",
  },
];

export type Reel = {
  id: string;
  title: string;
  views: string;
  client: string;
  /** Tailwind aspect class — varied for the masonry layout on /reels */
  aspect: "aspect-[9/16]" | "aspect-[4/5]" | "aspect-[3/4]";
  duration: string;
  /** Optional footage for the /reels player; a placeholder plays when empty. */
  videoUrl?: string;
  poster?: string;
  filmed?: boolean;
  directed?: boolean;
  edited?: boolean;
};

export const reels: Reel[] = [
  { id: "r1", title: "Match Day", views: "2.4M", client: "Stride", aspect: "aspect-[9/16]", duration: "00:14" },
  { id: "r2", title: "First Bite", views: "1.1M", client: "Ember Kitchen", aspect: "aspect-[4/5]", duration: "00:22" },
  { id: "r3", title: "Drop 03", views: "860K", client: "Maison Noor", aspect: "aspect-[9/16]", duration: "00:09" },
  { id: "r4", title: "Zero to 100", views: "3.2M", client: "Velocity", aspect: "aspect-[3/4]", duration: "00:18" },
  { id: "r5", title: "Room Tour", views: "540K", client: "Horizon", aspect: "aspect-[9/16]", duration: "00:31" },
  { id: "r6", title: "AI Morph", views: "1.8M", client: "Self", aspect: "aspect-[4/5]", duration: "00:12" },
  { id: "r7", title: "Pour Over", views: "720K", client: "Bloom Coffee", aspect: "aspect-[9/16]", duration: "00:16" },
  { id: "r8", title: "Behind the Cut", views: "410K", client: "Self", aspect: "aspect-[3/4]", duration: "00:27" },
];

/** The three cuts. Vertical / horizontal include AI work in that format; AI Cuts collects every AI piece. */
export const verticalProjects = projects.filter((p) => p.orientation === "vertical");
export const horizontalProjects = projects.filter((p) => p.orientation === "horizontal");
export const aiProjects = projects.filter((p) => p.category === "ai");

export function getProject(category: string, id: string): Project | undefined {
  return projects.find((p) => p.category === category && p.id === id);
}

export function getProjectsByCategory(category: string): Project[] {
  return projects.filter((p) => p.category === category);
}

export function projectHref(project: Project): string {
  return `/work/${project.category}/${project.id}`;
}
