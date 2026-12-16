import { Link } from "react-router-dom";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import SectionHeading from "./SectionHeading";
import { useAuth } from "../context/AuthContext";

const container = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] lg:w-[calc(100%-4rem)]";
const cards = [
  { icon: MedicalServicesOutlinedIcon, title: "Doctors' Community", text: "Join discussions on expert opinions and healthcare delivery.", to: "/doctors-opinions/#community" },
  { icon: ScienceOutlinedIcon, title: "PhD & Research Community", text: "Ask about methods, databases, publishing and funding.", to: "/phd-resources/#community" },
  { icon: ForumOutlinedIcon, title: "Community Q&A", text: "Ask questions and share trustworthy health resources.", to: "/general-resources/#community" },
];

export default function HomeCommunityTeaser() {
  const { user } = useAuth();
  return (
    <section className={`${container} py-16 max-md:py-12`}>
      <SectionHeading eyebrow="Join the conversation" title="Global Health Community" />
      <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-1">
        {cards.map(({ icon: Icon, title, text, to }) => (
          <Link key={title} to={to} className="group flex flex-col items-center rounded-xl border border-[#e5eef0] bg-white p-6 text-center transition hover:-translate-y-1 hover:border-[#079da7] hover:shadow-lg">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#eaf8f7] text-[#079da7]"><Icon /></span>
            <span className="text-lg font-extrabold text-[#1a2b43]">{title}</span>
            <span className="mt-2 text-sm text-[#34445d]">{text}</span>
          </Link>
        ))}
      </div>
      {!user && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/login/" className="rounded-lg bg-[#123c8c] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#079da7]">Login</Link>
          <Link to="/register/" className="rounded-lg border border-[#123c8c] px-6 py-2.5 text-sm font-extrabold text-[#123c8c] transition hover:bg-[#123c8c] hover:text-white">Create account</Link>
        </div>
      )}
    </section>
  );
}
