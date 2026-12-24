import { useEffect, useMemo, useState } from 'react';
import Icon from './Icon';
import { projects as cfg, site } from '../content';
import { session } from '../storage';

const GEM = {
  JavaScript: '#f2cf4a',
  TypeScript: '#3f86e0',
  GDScript: '#45b7c9',
  Python: '#5a8fd0',
  HTML: '#f07a4d',
  CSS: '#8f6fe0',
  'C#': '#7bc96f',
};

const CACHE_KEY = 'qx-repos-v1';
const pretty = (name) => cfg.titles[name] || name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const liveUrl = (name) => `https://${site.github}.github.io/${name}/`;

function ago(iso) {
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86400000));
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.round(days / 30)}mo ago`;
  return `${Math.round(days / 365)}y ago`;
}

function order(list) {
  const rank = (r) => {
    const i = cfg.featured.indexOf(r.name);
    return i === -1 ? Infinity : i;
  };
  return [...list].sort((a, b) => rank(a) - rank(b) || new Date(b.updated) - new Date(a.updated));
}

function normalize(r) {
  return {
    name: r.name,
    description: r.description || '',
    language: r.language,
    stars: r.stargazers_count,
    updated: r.pushed_at || r.updated_at,
    url: r.html_url,
    live: r.homepage || (r.has_pages ? liveUrl(r.name) : null),
  };
}

const CLIENT = (cfg.client || []).map((c) => ({ ...c, client: true, badge: c.badge || 'CLIENT WORK', url: null }));
const PRIVATE = (cfg.private || []).map((p) => ({ ...p, privateProject: true, badge: p.badge || 'PRIVATE REPO', url: null }));

function useRepos() {
  const [state, setState] = useState({ status: 'loading', repos: [] });

  useEffect(() => {
    try {
      const cached = JSON.parse(session.get(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.at < 3600_000) {
        setState({ status: 'live', repos: cached.repos });
        return;
      }
    } catch { /* ignore bad cache */ }

    const ctrl = new AbortController();
    fetch(`https://api.github.com/users/${site.github}/repos?per_page=100&sort=pushed`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        const hide = new Set([...cfg.hide, `${site.github}.github.io`].map((s) => s.toLowerCase()));
        const repos = order(data.filter((r) => !r.fork && !r.archived && !r.private && !hide.has(r.name.toLowerCase())).map(normalize));
        session.set(CACHE_KEY, JSON.stringify({ at: Date.now(), repos }));
        setState({ status: 'live', repos });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        const repos = order(
          cfg.fallback.map((r) => ({
            ...r,
            url: `https://github.com/${site.github}/${r.name}`,
            live: r.live ? liveUrl(r.name) : null,
          })),
        );
        setState({ status: 'offline', repos });
      });
    return () => ctrl.abort();
  }, []);

  return state;
}

// A beige plate with screws and a dark printed link strip (the business card's back).
function ProjectCard({ repo, index }) {
  const led = GEM[repo.language] || '#9fb3c6';
  const title = repo.title || pretty(repo.name);
  return (
    <article className={`proj plate ${repo.client || repo.privateProject ? 'proj--client' : ''}`} style={{ '--i': index }}>
      <span className="screw tl" aria-hidden="true" />
      <span className="screw tr" aria-hidden="true" />
      {(repo.client || repo.privateProject) && (
        <p className="proj-badge px">
          <span className={`led ${repo.privateProject ? 'led--g' : 'led--b'}`} aria-hidden="true" /> {repo.badge}
        </p>
      )}
      <h3 className="proj-title px">{title}</h3>
      {repo.role && <p className="proj-role">{repo.role}</p>}
      <p className="proj-desc" dir="auto">
        {repo.description || 'No description yet.'}
      </p>
      <div className="proj-meta">
        {repo.client || repo.privateProject ? (
          <div className="chips">
            {repo.stack.map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
          </div>
        ) : (
          <>
            {repo.language && (
              <span className="proj-lang">
                <span className="lang-dot" style={{ background: led }} aria-hidden="true" />
                {repo.language}
              </span>
            )}
            <span className="proj-stat" title={`${repo.stars} stars`}>
              <Icon name="star" size={14} /> {repo.stars}
            </span>
            <span className="proj-stat">updated {ago(repo.updated)}</span>
          </>
        )}
      </div>
      <div className="strip proj-strip">
        {repo.url && (
          <a href={repo.url} target="_blank" rel="noreferrer" aria-label={`${title} source code on GitHub`}>
            <Icon name="code" size={15} /> CODE ▸
          </a>
        )}
        {repo.live && (
          <a href={repo.live} target="_blank" rel="noreferrer" aria-label={`Open ${title}`}>
            <Icon name="play" size={13} /> {repo.client ? repo.live.replace(/^https?:\/\//, '').toUpperCase() : 'LIVE'} ▸
          </a>
        )}
        {repo.privateProject && !repo.url && !repo.live && (
          <span aria-label={`${title} is a private repository`}>PRIVATE REPO · BUILT LOCAL</span>
        )}
      </div>
    </article>
  );
}

export default function Projects() {
  const { status, repos: ghRepos } = useRepos();
  const [filter, setFilter] = useState('All');

  const repos = useMemo(() => (status === 'loading' ? [] : [...CLIENT, ...PRIVATE, ...ghRepos]), [status, ghRepos]);
  const languages = useMemo(
    () => ['All', ...(CLIENT.length ? ['Client'] : []), ...new Set(repos.map((r) => r.language).filter(Boolean))],
    [repos],
  );
  const shown =
    filter === 'All' ? repos : filter === 'Client' ? repos.filter((r) => r.client) : repos.filter((r) => r.language === filter);

  return (
    <section id="work" className="section reveal">
      <div className="section-head">
        <p className="eyebrow">
          <span className="led led--a" aria-hidden="true" /> 01 · WORK
        </p>
        <h2 className="section-title">PROJECTS</h2>
      </div>

      <div className="toolbar">
        <div className="filter-keys" role="group" aria-label="Filter projects by language">
          {languages.map((l) => (
            <button key={l} aria-pressed={filter === l} className={`key key--sm ${filter === l ? 'key--bondi is-down' : ''}`} onClick={() => setFilter(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <span className={`sync px sync--${status}`}>
          <span className={`led ${status === 'loading' ? 'led--a' : status === 'live' ? 'led--g' : ''}`} aria-hidden="true" />
          {status === 'loading' ? 'SYNCING…' : status === 'live' ? `${ghRepos.length} LIVE FROM GITHUB` : 'OFFLINE COPY'}
        </span>
      </div>

      {status === 'loading' ? (
        <p className="loading px">LOADING REPOSITORIES…</p>
      ) : (
        <div className="projs">
          {shown.map((r, i) => (
            <ProjectCard key={r.name} repo={r} index={i} />
          ))}
        </div>
      )}

      <p className="projs-foot px">
        <a href={`https://github.com/${site.github}`} target="_blank" rel="noreferrer">
          GITHUB.COM/{site.github.toUpperCase()} <Icon name="external" size={14} />
        </a>
      </p>
    </section>
  );
}
