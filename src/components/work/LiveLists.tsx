import { appItems, livePages, PAGE_FOLDERS, repoItem } from "../../data/work";
import { GITHUB_PROFILE, GITHUB_USER, updatedLabel, useGitHubRepos, useSitePages } from "../../lib/github";
import WorkList from "./WorkList";

function RowsLoading() {
  return (
    <div className="work-loading" role="status">
      <span className="sr-only">Loading recent work from GitHub</span>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} />
      ))}
    </div>
  );
}

/** Live pages, live apps and the latest public repositories. */
export default function LiveLists({ heading: H = "h3" }: { heading?: "h3" | "h4" }) {
  const { repos, status } = useGitHubRepos(true);
  const pages = livePages(repos, useSitePages(PAGE_FOLDERS), updatedLabel);
  const recent = repos.slice(0, 10).map((r) => repoItem(r, updatedLabel(r.pushedAt)));

  return (
    <div className="live-lists">
      <section>
        <H className="work-heading">GitHub Pages, live now</H>
        <WorkList items={pages} label="GitHub Pages" />
      </section>
      <section>
        <H className="work-heading">Live apps</H>
        <WorkList items={appItems} label="Live apps" />
      </section>
      <section aria-busy={status === "loading"}>
        <H className="work-heading">Recent public work</H>
        {status === "loading" ? <RowsLoading /> : <WorkList items={recent} label="Recent public work" />}
        <a className="work-more" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
          All repositories by @{GITHUB_USER}
        </a>
      </section>
    </div>
  );
}
