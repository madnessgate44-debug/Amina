import {makeScene2D, Circle, Txt} from '@motion-canvas/2d';
import {createRef, all} from '@motion-canvas/core';
export default makeScene2D(function* (view) {
  const c = createRef<Circle>(); const t = createRef<Txt>();
  view.add(<><Circle ref={c} size={120} fill="#e13238" x={-300}/><Txt ref={t} text="generic test" fill="white" y={150} opacity={0}/></>);
  yield* all(c().position.x(300,1.5), c().fill('#3b82f6',1.5), t().opacity(1,1));
  yield* c().scale(1.5,0.5);
});
