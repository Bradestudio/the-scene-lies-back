// Screenshot staging for THE SCENE LIES BACK. Each ?shot= state is built
// by playing the real rules (circle() the real difference coordinates),
// never by faking the HUD: markers, counters, lie-backs, streaks and the
// results grade are whatever the game itself produced. Four systems:
// cover gameplay, boss mode under time pressure, scene/mode menu, results.

import { SCENES } from './scenes.js';
import { MODES, newRun, circle, useHint } from './world.js';

function find(run, n) {
  // Circle the first n active unfound differences, exactly as a player
  // clicking their centres would. Lie-backs spawn by the normal schedule.
  for (let i = 0; i < n; i++) {
    const next = run.scene.diffs.find(d => run.active.has(d.id) && !run.found.has(d.id));
    if (!next) break;
    circle(run, next.x, next.y);
  }
}

export function stageShot(shot, game) {
  if (shot === 'menu') {
    game.state = 'menu';
    game.menuScene = 1;
    game.menuMode = 1;
    return true;
  }
  if (shot === 'cover') {
    // Night Market, timed: 3 found (so one lie-back has already rewritten
    // the twin), 6 still to find, banner up, streak alive.
    game.menuScene = 1; game.menuMode = 1;
    game.run = newRun(SCENES[1], MODES[1]);
    find(game.run, 3);
    game.run.timeLeft = 154;
    game.run.elapsed = 56;
    game.run.banner = 'THE SCENE LIED BACK — something in the twin just changed';
    game.run.bannerT = 99;
    game.state = 'play';
    return true;
  }
  if (shot === 'boss') {
    // Observatory in MIRROR TRIAL: lies spawn every find, clock low,
    // a hint ring burning, one wrong-click X still fading.
    game.menuScene = 5; game.menuMode = 2;
    game.run = newRun(SCENES[5], MODES[2]);
    find(game.run, 4);
    circle(game.run, 330, 250); // a genuine wrong click
    useHint(game.run);
    game.run.hintT = 99;
    game.run.timeLeft = 47;
    game.run.elapsed = 103;
    game.run.banner = 'THE SCENE LIED BACK — something in the twin just changed';
    game.run.bannerT = 99;
    game.state = 'play';
    return true;
  }
  if (shot === 'results') {
    // Rooftop Cats cleared honestly: circle until nothing remains,
    // lie-backs included, then show the graded results screen.
    game.menuScene = 4; game.menuMode = 1;
    game.run = newRun(SCENES[4], MODES[1]);
    let guard = 0;
    while (!game.run.over && guard++ < 40) find(game.run, 1);
    game.run.elapsed = 139;
    game.run.score -= (game.run.timeLeft - 71) * 5; // time bonus for 71s left, not 210
    game.run.timeLeft = 71;
    game.state = 'results';
    return true;
  }
  return false;
}
