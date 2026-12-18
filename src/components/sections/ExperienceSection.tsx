import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { fetchExperiences, queryKeys } from "../../lib/queries";
import {
  diffMonths,
  formatCareerRange,
  formatDuration,
  formatPeriod,
  getDurationLabel,
} from "../../lib/dates";
import { openExternalLink, getErrorMessage } from "../../lib/utils";
import {
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  SectionTitle,
  SectionWrapper,
} from "../ui";

export function ExperienceSection() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.experiences,
    queryFn: fetchExperiences,
  });

  const totalDuration = useMemo(() => {
    if (!data?.length) return "";
    const totalMonths = data.reduce(
      (sum, item) => sum + diffMonths(item.startDt, item.endDt),
      0,
    );
    return formatDuration(totalMonths);
  }, [data]);

  return (
    <SectionWrapper id="experience" className="section--alt">
      <SectionTitle
        title="Experience"
        badge={totalDuration ? totalDuration : undefined}
      />

      {isLoading && <LoadingState />}
      {isError && (
        <ErrorState
          message={`경력 데이터를 불러오지 못했습니다. (${getErrorMessage(error)})`}
        />
      )}
      {!isLoading && !isError && data?.length === 0 && (
        <EmptyState message="등록된 경력이 없습니다. Supabase experiences 테이블과 RLS 정책을 확인하세요." />
      )}

      {!!data?.length && (
        <ul className="experience-list">
          {data.map((company) => (
            <li key={company.id} className="experience-company">
              <div className="experience-company__header">
                <h3 className="experience-company__name">{company.company}</h3>
                <span className="experience-company__duration">
                  {getDurationLabel(company.startDt, company.endDt)}
                </span>
                <span className="experience-company__duration">
                  {formatCareerRange([company])}
                </span>
              </div>
              <p className="experience-company__role">{company.job}</p>

              <div className="experience-projects">
                {company.projects?.map((project) => (
                  <article key={project.id} className="experience-project">
                    <div className="experience-project__title-row">
                      <h4 className="experience-project__title">
                        {project.name}
                      </h4>
                      {project.pageLink && (
                        <IconButton
                          label="데모 링크"
                          onClick={(e) => openExternalLink(project.pageLink, e)}
                        >
                          <ExternalLink size={14} />
                        </IconButton>
                      )}
                    </div>
                    <em className="experience-project__desc">{project.info}</em>
                    <time className="experience-project__period">
                      {formatPeriod(project.startDt, project.endDt)}
                    </time>
                    {project.contribution &&
                      project.contribution.length > 0 && (
                        <div className="experience-project__detail">
                          <span>기여도</span>
                          <ul>
                            {project.contribution.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {!!project.cases?.length && (
                      <div className="experience-cases">
                        {project.cases?.map((item) => (
                          <article key={item.title} className="experience-case">
                            <h5 className="experience-case__title">
                              {item.title}
                            </h5>
                            <div className="experience-case__block">
                              <span>문제</span>
                              <p>{item.problem}</p>
                            </div>
                            {item.solution.length > 0 && (
                              <div className="experience-case__block">
                                <span>해결방법</span>
                                <ul>
                                  {item.solution.map((line, i) => (
                                    <li key={i}>{line}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {item.result && (
                              <div className="experience-case__block">
                                <span>결과</span>
                                <p>{item.result}</p>
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                    {project.skills_img?.length > 0 && (
                      <div className="experience-project__skills">
                        {project.skills_img.map((src, i) => (
                          <img key={i} src={src} alt="" loading="lazy" />
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionWrapper>
  );
}
