import { about, chapters, lessons, marquee, years } from "@/lib/content";
import Motion from "@/components/Motion";
import SceneLoader from "@/components/SceneLoader";

// Вся разметка собирается при сборке (статический HTML). JS только оживляет её.

const Letters = ({ text }: { text: string }) => (
  <>
    {[...text].map((c, i) =>
      c === " " ? <span key={i}>&nbsp;</span> : <span key={i} style={{ "--i": i } as React.CSSProperties}>{c}</span>,
    )}
  </>
);

const Split = ({ text }: { text: string }) => (
  <>
    {text.split(" ").map((w, i) => (
      <span key={i}>
        <span className="w">
          <span style={{ "--i": i } as React.CSSProperties}>{w}</span>
        </span>{" "}
      </span>
    ))}
  </>
);

const Marquee = ({ shift, dir, dark }: { shift: number; dir: 1 | -1; dark?: boolean }) => {
  const s = [...marquee.slice(shift), ...marquee.slice(0, shift)].join("").repeat(3);
  return (
    <div className={dark ? "marq b" : "marq"}>
      <div className="mt" data-dir={dir}>
        <span>{s}</span>
        <span>{s}</span>
      </div>
    </div>
  );
};

export default function Page() {
  return (
    <>
      <SceneLoader />
      <div id="pre" aria-hidden="true">
        <div>
          <Letters text="Кому звонить?" />
        </div>
      </div>
      <div id="cur" aria-hidden="true" />
      <div id="bar" />
      <nav>
        <b>Портфолио</b>
        <a className="mag opt" href="#about">О проекте</a>
        <a className="mag" href="#ch">Как я делала</a>
      </nav>

      <header className="band hero" data-stage="hero">
        <div className="in">
          <h1 data-split>
            <Split text="Кому звонить, чтобы открыли вклад" />
          </h1>
          <div className="sub" data-r>кейс по машинному обучению</div>
          <p data-r>Модель, которая подсказывает банку, каким клиентам звонить в первую очередь.</p>
          <div className="scrl" data-r>
            <i />
            Листайте, а по сцене можно кликать
          </div>
        </div>
      </header>

      <div data-skew aria-hidden="true">
        <Marquee shift={0} dir={-1} />
        <Marquee shift={1} dir={1} dark />
      </div>

      <section id="about" data-stage="about">
        <div className="st">
          <h2 data-split>
            <Split text="О чём этот проект" />
          </h2>
          <div className="lit" id="lit">
            {about.split(" ").map((w, i) => (
              <span key={i}>
                <span className={w.startsWith("*") ? "k" : undefined}>{w.replace("*", "")}</span>{" "}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="ch" data-stage="ch">
        <div className="st">
          <div id="trk">
            <div className="pan lead">
              <h2>Как я делала, по шагам</h2>
              <p>Лента едет вбок, пока вы листаете вниз.</p>
            </div>
            {chapters.map((c) => (
              <div className="pan card" key={c.ghost}>
                <div className="ghost" aria-hidden="true">{c.ghost}</div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="x2" data-stage="x2">
        <div className="st">
          <div>
            <div id="x2n">×2</div>
            <p>в два раза точнее, чем звонить наугад</p>
          </div>
        </div>
      </section>

      <section className="band" data-stage="drift">
        <div className="in card drift" data-r>
          <div>
            <h2 data-split>
              <Split text="Мир меняется быстрее модели" />
            </h2>
            <p>
              За два года доля клиентов, согласившихся открыть вклад, выросла примерно в 10 раз. Модель, обученная на
              прошлом, на будущем ошибается чаще, поэтому её нужно регулярно переобучать.
            </p>
          </div>
          <div className="yrs" data-r>
            {years.map((y, i) => (
              <div className="yr" key={y.year}>
                <div className="big">{y.label}</div>
                <i style={{ "--i": i, height: `${(y.value / 52.1) * 78}%` } as React.CSSProperties} />
                <b>{y.year}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" data-stage="deck">
        <div className="in">
          <h2 data-split style={{ marginBottom: 40 }}>
            <Split text="Чему меня научил проект" />
          </h2>
          <div>
            {lessons.map((l, i) => (
              <div className="card sc" key={l.title} style={{ "--i": i } as React.CSSProperties}>
                <div className="ic" />
                <div>
                  <h3>{l.title}</h3>
                  <p>{l.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer data-stage="end">
        <div className="in">
          <div id="bye">
            <Letters text="Спасибо!" />
          </div>
          <p>
            Учебный проект на датасете Bank Marketing Campaign (курс EPAM). Python, scikit-learn, LightGBM, SHAP.
            Сайт: Next.js и Three.js.
          </p>
        </div>
      </footer>

      <Motion />
    </>
  );
}
