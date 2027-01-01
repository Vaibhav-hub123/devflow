import { useSession } from './session'
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CirclePlay,
  Workflow,
  PanelsTopLeft,
  Network,
  Columns3,
  ShieldCheck,
  Layers,
  CheckCheck,
  Users,
} from 'lucide-react'
import { Brand, Avatar, Status } from './ui'
import Orbit from './Orbit'
import './landing.css'

const demos = ['Platform API', 'DevFlow Web', 'Mobile SDK']
const examples = [
  ['Configure rate limits', 'Build session routes', 'Define API schema'],
  ['Review color tokens', 'Build project board', 'Set up routing'],
  ['Write SDK guide', 'Handle offline sync', 'Add type exports'],
]
function Showcase() {
  const [project, set] = useState(null),
    ref = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.84) {
          set((p) => p ?? 1)
          observer.disconnect()
        }
      },
      { threshold: 0.84 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <section id="product" ref={ref} className="demo">
      <header className="row">
        <div className="group">
          <i />
          <i />
          <i />
          <span className="trail">
            <PanelsTopLeft /> Workspace <span>/</span>{' '}
            {project === null ? 'Projects' : demos[project]}
          </span>
        </div>
        <div className="group">
          {['Constellation', 'Blueprint'].map((item, i) => (
            <button
              key={item}
              aria-pressed={Number(project !== null) === i}
              onClick={() => set(i ? 1 : null)}
            >
              {i ? <Columns3 /> : <Network />}
              {item}
            </button>
          ))}
        </div>
      </header>
      {project === null ? (
        <div className="sampleMap">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path
              d="M16 62L50 36L84 62"
              fill="none"
              stroke="#6386e5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {demos.map((name, i) => (
            <button key={name} onClick={() => set(i)}>
              <Layers />
              {name}
              <ArrowRight />
            </button>
          ))}
        </div>
      ) : (
        <div className="sampleBoard">
          <div className="row">
            <h2>{demos[project]}</h2>
            <code>33% complete</code>
          </div>
          <div className="columns">
            {['TODO', 'IN_PROGRESS', 'DONE'].map((s, i) => (
              <div key={s}>
                <Status value={s} />
                <article className="row">
                  {examples[project][i]}
                  <Avatar person={{ name: ['Kai Lee', 'Mia Shah', 'Alex Kim'][i] }} />
                </article>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
export default function Landing() {
  const { user } = useSession()
  return (
    <main className="landing">
      <header>
        <nav className="row wrap">
          <Brand />
          <div className="links group">
            <a href="#product">Product</a>
            <a href="#features">Features</a>
            {user ? (
              <Link className="btn primary" to="/workspace">
                Workspace <ArrowRight />
              </Link>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link className="btn primary" to="/register">
                  Get started <ArrowRight />
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <div className="wrap">
        <section className="hero">
          <div className="copy">
            <div className="eyebrow">
              <Workflow />
              Developer workspace
            </div>
            <h1>
              Great work
              <br />
              is <span>connected.</span>
            </h1>
            <p>
              One workspace for your ideas, projects, tasks and the people who bring them to life.
            </p>
            <div className="group">
              <Link className="btn primary" to="/register">
                Get started free <ArrowRight />
              </Link>
              <a className="btn" href="#product">
                <CirclePlay />
                Explore product
              </a>
            </div>
          </div>
          <Orbit />
        </section>
        <Showcase />
        <section id="features">
          {[
            [
              Layers,
              'Plan across projects',
              'Select a project in Constellation to review its progress, owner and deadlines.',
            ],
            [
              CheckCheck,
              'Track every task',
              'Move tasks across the board or inspect them by status in Blueprint.',
            ],
            [
              Users,
              'Share the work',
              'Assign tasks to teammates and see who’s responsible at a glance.',
            ],
            [
              ShieldCheck,
              'Control access',
              'Choose who can manage a project, edit tasks or follow along as a viewer.',
            ],
          ].map(([Icon, title, body]) => (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </section>
        <footer className="row">
          <Brand />
          <Link to="/register" className="group">
            Get started <ArrowRight />
          </Link>
        </footer>
      </div>
    </main>
  )
}
