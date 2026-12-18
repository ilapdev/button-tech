const stage = document.querySelector("main");
const classic = document.querySelector(".classic");
const modern = document.querySelector(".modern");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let active = classic;
let switching = false;
const thought = document.querySelector(".thought");
let timer;

function dismiss() {
  clearTimeout(timer);
  if (thought.contains(document.activeElement)) active.querySelector("button").focus();
  thought.hidden = true;
}

function tellStory() {
  const future = active === modern;
  const lines = future ? [
    ["Вот это прогресс!", "В 2027-м у меня появился напарник. ИИ уже прямо в редакторе."],
    ["Пишем код вместе", "Я предлагаю идею, ИИ набрасывает код. А потом мы спорим, как должна прыгать кнопка."],
    ["Моя мечта — работать в Авито", "Хочу попасть к вам на стажировку и стать фронтенд- или фулстек-разработчиком."]
  ] : [
    ["Эх, вернуть бы 2016-й…", "Я бы сразу пошёл устраиваться в Авито фронтенд-разработчиком."],
    ["Как же я скучал по этому!", "Писать код руками. Обновлять страницу. И радоваться, когда кнопка наконец-то прыгнула."]
  ];
  let step = 0;
  function show() {
    const [title, body] = lines[step++];
    thought.classList.toggle("future", future);
    thought.querySelector("strong").textContent = title;
    thought.querySelector("p").textContent = body;
    thought.querySelector("a").hidden = !(future && step === lines.length);
    thought.hidden = false;
    if (!reduced.matches && thought.animate) {
      thought.animate([{ opacity: 0, transform: "translateY(14px) scale(.96)" },
        { opacity: 1, transform: "none" }], { duration: 360, easing: "ease-out" });
    }
    if (step < lines.length) timer = setTimeout(show, 4500);
    else if (!future) timer = setTimeout(dismiss, 5500);
  }
  timer = setTimeout(show, 550);
}
thought.querySelector("button").addEventListener("click", dismiss);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") dismiss();
});

function fit() {
  const width = stage.clientWidth;
  classic.style.setProperty("--scale", Math.min(1, width / 1024));
  modern.style.setProperty("--scale", Math.min(1.25, width / 1900));
  const height = Math.ceil(active.getBoundingClientRect().height);
  stage.style.height = Math.max(innerHeight, height) + "px";
}

async function travel(event) {
  if (switching) return;
  switching = true;
  dismiss();
  const button = event.currentTarget;
  const previous = active;
  const { x, y, width, height } = button.getBoundingClientRect();
  const cx = x + width / 2;
  const cy = y + height / 2;
  const next = previous === classic ? modern : classic;
  const layer = document.createElement("div");
  layer.className = "reveal";
  const colors = ["#00aaff", "#965cff", "#ff4053", "#04e061"];
  if (next === classic) colors.reverse();

  // Every wave starts at the button and ends beyond the farthest corner.
  const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
  const waves = colors.map(color => {
    const wave = document.createElement("div");
    wave.className = "reveal";
    wave.style.background = color;
    return wave;
  });
  stage.append(...waves, layer);
  layer.append(next);
  next.hidden = false;
  previous.inert = true;
  next.inert = true;
  active = next;
  fit();

  try {
    if (!reduced.matches && layer.animate) {
      const circle = r => "circle(" + r + "px at " + cx + "px " + cy + "px)";
      const animations = [...waves, layer].map((node, i) => node.animate(
        [{ clipPath: circle(0) }, { clipPath: circle(radius + 8) }],
        { duration: 720, delay: i * 27, easing: "cubic-bezier(.45,0,.15,1)", fill: "both" }
      ));
      await Promise.all(animations.map(a => a.finished));
    }
  } finally {
    previous.hidden = true;
    stage.append(next);
    for (const node of [...waves, layer]) node.remove();
    next.inert = false;
    document.title = next === classic ? "Avito — 2016" : "Авито — 2027";
    window.scrollTo(0, 0);
    next.querySelector("button").focus({ preventScroll: true });
    switching = false;
    fit();
    tellStory();
  }
}

for (const button of stage.querySelectorAll("button[data-year]")) {
  button.addEventListener("click", travel);
}
window.addEventListener("resize", fit);
fit();
tellStory();

