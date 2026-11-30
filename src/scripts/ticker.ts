/* Toolkit logo ticker. Each [data-ticker] row holds one list inside .tk-track;
   the list is repeated until it covers the row, then scrolls in a seamless loop. */
document.querySelectorAll<HTMLElement>("[data-ticker]").forEach((row, index) => {
  const track = row.querySelector<HTMLElement>(".tk-track")!;
  const set = track.firstElementChild as HTMLElement;

  let loop = 1;
  const fill = () => {
    loop = set.offsetWidth || 1;
    const needed = Math.ceil(row.clientWidth / Math.max(1, set.offsetWidth)) + 1;
    while (track.children.length < needed) track.appendChild(set.cloneNode(true));
  };

  let offset = 0, speed = 48, wanted = 48, last = performance.now();
  row.addEventListener("pointerenter", () => (wanted = 12));
  row.addEventListener("pointerleave", () => (wanted = 48));

  const step = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    speed += (wanted - speed) * Math.min(1, dt * 6);
    offset = (offset + speed * dt) % loop;
    track.style.transform = `translate3d(${index % 2 ? offset - loop : -offset}px,0,0)`;
    requestAnimationFrame(step);
  };

  document.fonts.ready.then(() => {
    fill();
    window.addEventListener("resize", fill);
    requestAnimationFrame(step);
  });
});
