(() => {
  const series = window.csc466Trace;
  if (!series) return;

  const panel = document.getElementById("trace");
  const slider = document.getElementById("trace-time");
  const button = document.getElementById("trace-play");
  const clock = document.getElementById("trace-clock");
  const intended = document.getElementById("trace-intended");
  const applied = document.getElementById("trace-applied");
  const cutoff = document.getElementById("trace-cutoff");
  const transmission = document.getElementById("trace-transmission");
  const start = Number(slider.min);
  const end = Number(slider.max);
  let frame = null;

  function stateAt(points, time) {
    let value = points[0][1];
    for (const [when, next] of points) {
      if (when > time) break;
      value = next;
    }
    return value;
  }

  function render(time) {
    slider.value = String(Math.round(time));
    const seconds = (time / 1000).toFixed(2);
    clock.value = seconds + " s";
    slider.setAttribute("aria-valuetext", seconds + " seconds");
    intended.textContent = stateAt(series.intended, time) ? "Right" : "Neutral";
    applied.textContent = stateAt(series.applied, time) ? "Right" : "Stopped";
    cutoff.textContent = stateAt(series.cutoff, time).toFixed(1) + " ms";
    transmission.textContent = stateAt(series.paused, time) ? "Paused" : "Sending";
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    button.textContent = "Play trace";
  }

  slider.addEventListener("input", () => {
    stop();
    render(Number(slider.value));
  });

  button.addEventListener("click", () => {
    if (frame !== null) {
      stop();
      return;
    }
    const offset = Number(slider.value) >= end ? start : Number(slider.value);
    const started = performance.now();
    button.textContent = "Pause trace";
    function tick(now) {
      const time = Math.min(end, offset + now - started);
      render(time);
      if (time === end) stop();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });

  clock.setAttribute("aria-live", "off");
  render(start);
  panel.hidden = false;
})();
