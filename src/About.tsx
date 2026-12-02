/** Written for the Mosaic Fellowship panel: the problem, the evidence, the system, the numbers it moves. */
export default function About() {
  return (
    <div className="about">
      <p className="kicker">Behind this concept</p>
      <h2 className="sh">The product works. The wait is where people quit.</h2>
      <p>I interviewed 5 Be Bodywise customers. Results take 1 to 4 months, and in that wait every one of them hit the same four doubts.</p>
      <ol className="doubts">
        <li><b>Is it working?</b><span>"Not seeing results as quickly as I expected made me wonder whether the product was actually working."</span></li>
        <li><b>Am I doing it right?</b><span>"I thought maybe my application technique was wrong."</span></li>
        <li><b>I keep forgetting.</b><span>"Sometimes I forget or skip it because of my busy schedule."</span></li>
        <li><b>How much is left?</b><span>"With the opaque roll-on tube, it's hard to tell how much serum is left until it runs out mid-application."</span></li>
      </ol>
      <h3 className="sh3">The gap</h3>
      <p>4 of 5 bought through Instagram ads, Nykaa or quick commerce. They never reach the Be Bodywise app, where the quiz, the experts and the chat live. The pack is the one thing every buyer holds, so a QR on it is the way in. No login, no download.</p>
      <h3 className="sh3">The system</h3>
      <ul className="sys">
        <li><b>Daily</b> A guided routine with a voice coach in English or Hindi. Doing it is the log.</li>
        <li><b>Weekly</b> A lined-up photo and one tap: less, same or more. The photos become a time-lapse she owns.</li>
        <li><b>Monthly</b> A see-through pack with a reorder date that allows for delivery.</li>
        <li><b>When stuck</b> Her own weeks, summarised, carried into the Bodywise app for an expert.</li>
      </ul>
      <h3 className="sh3">What it should move</h3>
      <div className="metrics">
        <div><b>Routine adherence</b><span>days done in weeks 3 to 8</span></div>
        <div><b>Repeat order rate</b><span>second pack before the first runs out</span></div>
        <div><b>App installs</b><span>from marketplace buyers, via the expert hand-off</span></div>
      </div>
      <h3 className="sh3">Honest by design</h3>
      <p>Usage steps and milestones come only from Be Bodywise product pages. No invented results or percentages. Photos and answers never leave the phone. "Days per pack" is an estimate she can edit.</p>
      <p className="fineprint">Concept prototype by Aryan Duggal for the Mosaic Fellowship. Not an official Bodywise product.</p>
    </div>
  );
}
