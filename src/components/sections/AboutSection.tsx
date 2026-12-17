import { Calendar, GraduationCap, Mail, MapPin } from "lucide-react";
import { SectionWrapper } from "../ui";
import { asset } from "../../lib/utils";

const RESUME_PDF = asset(encodeURI("/조소연_경력기술서.pdf"));

const PROFILE_DETAILS = [
  // { icon: Calendar, label: "1996.10.16" },
  // { icon: MapPin, label: "서울특별시 광진구" },
  { icon: GraduationCap, label: "한국산업기술대학교 게임공학과" },
] as const;

export function AboutSection() {
  return (
    <SectionWrapper id="about" className="section--hero">
      <div className="hero">
        <div className="hero__heading">
          <h1 className="hero__name">조소연</h1>
          <p className="hero__greeting">Frontend Developer</p>
        </div>
        <img
          src={asset("/images/profile.png")}
          alt="조소연 프로필"
          className="hero__photo"
        />
        <div className="hero__intro">
          <p>
            건설업·서비스업 관리자가 쓰는 근태·결제 페이지의 프론트엔드를 혼자
            맡아 왔습니다.
          </p>
          <p>
            카드·가상계좌 결제, 엑셀 서식 다운로드, A4 인쇄, 주소·지도 검색, SSE
            실시간 메시지를 그 서비스에 붙여 왔습니다.
          </p>
        </div>
        <div className="hero__links">
          <a
            href="https://github.com/josoyean"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <span className="hero__links-divider" aria-hidden>
            /
          </span>
          <a href="mailto:dlfjswhtnals@naver.com">Email</a>
          <span className="hero__links-divider" aria-hidden>
            /
          </span>
          <a href={RESUME_PDF} target="_blank" rel="noopener noreferrer">
            Resume
          </a>
        </div>
      </div>

      <ul className="profile-details">
        {PROFILE_DETAILS.map(({ icon: Icon, label }) => (
          <li key={label} className="profile-details__item">
            <Icon size={15} strokeWidth={1.5} aria-hidden />
            <span>{label}</span>
          </li>
        ))}
        <li className="profile-details__item">
          <Mail size={15} strokeWidth={1.5} aria-hidden />
          <a href="mailto:dlfjswhtnals@naver.com">dlfjswhtnals@naver.com</a>
        </li>
      </ul>
    </SectionWrapper>
  );
}
