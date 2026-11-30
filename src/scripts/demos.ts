/* The six clickable product demos. All data in them is made up. */
import { $, $$ } from "./util";

export function demos() {
  // AdTown: pick a spot, book it
  const booked: Record<string, boolean> = {};
  let spot = "Roadside billboard";
  const adName = $("#adName"), adState = $("#adState"), adBook = $<HTMLButtonElement>("#adBook"), pins = $$(".pin");
  const renderAd = () => {
    adName.textContent = spot;
    adState.textContent = booked[spot] ? "Booked. Photo proof received" : "Price shown upfront";
    adBook.textContent = booked[spot] ? "Reset" : "Book this spot";
    pins.forEach((p) => {
      p.setAttribute("aria-pressed", String(p.dataset.spot === spot));
      p.classList.toggle("booked", !!booked[p.dataset.spot!]);
    });
  };
  pins.forEach((p) => {
    p.setAttribute("aria-label", p.dataset.spot!);
    p.addEventListener("click", () => { spot = p.dataset.spot!; renderAd(); });
  });
  adBook.addEventListener("click", () => { booked[spot] = !booked[spot]; renderAd(); });

  // Attendify: scan to check in
  const scan = $<HTMLButtonElement>("#attScan"), third = $("#attThird"), count = $("#attCount"), qr = $("#attQr"), live = $("#attLive");
  let checkedIn = false;
  const setThird = (on: boolean) => {
    checkedIn = on;
    third.classList.toggle("in", on);
    $("em", third).textContent = on ? "In" : "Away";
    count.textContent = on ? "3 of 3 in" : "2 of 3 in";
    scan.textContent = on ? "Reset" : "Scan to check in";
  };
  scan.addEventListener("click", () => {
    if (checkedIn) return setThird(false);
    scan.disabled = true;
    qr.classList.remove("go");
    void qr.offsetWidth;
    qr.classList.add("go");
    setTimeout(() => {
      setThird(true);
      scan.disabled = false;
      live.textContent = "Member 3 checked in";
    }, 900);
  });

  // Stewix: approve an agent action
  const approval = $("#approval"), result = $("#agentResult"), replay = $<HTMLButtonElement>("#agentReplay");
  $$("[data-approve]").forEach((b) => b.addEventListener("click", () => {
    approval.hidden = true;
    result.hidden = false;
    replay.hidden = false;
    result.textContent = b.dataset.approve === "yes" ? "Done. Invoice 12 is now marked paid." : "Okay. Nothing was changed.";
    replay.focus({ preventScroll: true });
  }));
  replay.addEventListener("click", () => {
    approval.hidden = false;
    result.hidden = replay.hidden = true;
    result.textContent = "";
    $("[data-approve]").focus({ preventScroll: true });
  });

  // Litmus: scan, then fix
  const page = $("#scanPage"), run = $<HTMLButtonElement>("#scanRun"), state = $("#scanState"), f1 = $(".f1"), f2 = $(".f2");
  let stage = 0;
  run.addEventListener("click", () => {
    if (stage === 0) {
      run.disabled = true;
      state.textContent = "Scanning";
      page.classList.add("scanning");
      setTimeout(() => {
        page.classList.remove("scanning");
        page.classList.add("found");
        state.textContent = "2 weak spots found";
        run.textContent = "Fix them";
        run.disabled = false;
        stage = 1;
      }, 1500);
    } else if (stage === 1) {
      page.classList.replace("found", "fixed");
      f1.textContent = "Answer moved to the top";
      f2.textContent = "Author and date added";
      state.textContent = "Both fixed";
      run.textContent = "Start over";
      stage = 2;
    } else {
      page.classList.remove("fixed");
      f1.textContent = "Answer sits too low";
      f2.textContent = "No author or date";
      state.textContent = "Not scanned yet";
      run.textContent = "Run scan";
      stage = 0;
    }
  });

  // Dfren Learn: trace a leaked frame
  const screen = $("#screen"), trace = $("#traceRun"), traceState = $("#traceState");
  trace.addEventListener("click", () => {
    const on = screen.classList.toggle("traced");
    traceState.textContent = on ? "Matched to a buyer account" : "Source unknown";
    trace.textContent = on ? "Reset" : "Trace the frame";
  });

  // DispatchIQ: analyse a job photo
  const photo = $("#photo"), analyse = $("#photoRun"), photoState = $("#photoState"), match = $(".match");
  analyse.addEventListener("click", () => {
    const on = photo.classList.toggle("done");
    match.classList.toggle("ranked", on);
    photoState.textContent = on ? "Flagged. Best match: Technician A" : "Waiting for analysis";
    analyse.textContent = on ? "Reset" : "Analyze photo";
  });
}
