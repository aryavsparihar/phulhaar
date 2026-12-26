// The design's own drawing: a silk shade with 34 strands of fringe, each numbered so that the sway
// can run along the hem. Its own file, loaded only once somebody switches the lamp on.
import shade from './lamp-shade.svg?raw';

export default function LampShade() {
  return (
    <span
      className="lamp-silk"
      // Our own committed drawing, never anything a visitor or the admin typed.
      dangerouslySetInnerHTML={{__html: shade}}
    />
  );
}
