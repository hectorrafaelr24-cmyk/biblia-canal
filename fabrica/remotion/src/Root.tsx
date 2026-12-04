import { Composition } from "remotion";
// @ts-ignore
import { MotionVideo } from "./MotionVideo.jsx";
// @ts-ignore
import { Demo } from "./kit/Demo.jsx";
import { sampleProps } from "./sample";
// @ts-ignore
import { Storytime, storytimeFrames } from "./Storytime.jsx";
import ep01 from "../../ep01/props.json";
// @ts-ignore
import { Historia } from "./Historia.jsx";
// @ts-ignore
import { Historia2 } from "./Historia2.jsx";
// @ts-ignore
import { Historia3 } from "./Historia3.jsx";
// @ts-ignore
import { Historia4 } from "./Historia4.jsx";
// @ts-ignore
import { Historia5 } from "./Historia5.jsx";

export const Root: React.FC = () => (
  <>
    <Composition id="MotionVideo" component={MotionVideo} fps={30} width={1080} height={1920} durationInFrames={300}
      defaultProps={sampleProps as any}
      calculateMetadata={({ props }: { props: any }) => ({
        durationInFrames: props.beats.reduce((s: number, b: any) => s + Math.max(1, Math.ceil((b.duration || 2) * 30)), 0),
      })} />
    <Composition id="Storytime" component={Storytime} fps={30} width={1080} height={1920} durationInFrames={300}
      defaultProps={ep01 as any} calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: storytimeFrames(props) })} />
    <Composition id="Historia" component={Historia} fps={30} width={1080} height={1920} durationInFrames={120} />
    <Composition id="Historia2" component={Historia2} fps={30} width={1080} height={1920} durationInFrames={210} />
    <Composition id="Historia3" component={Historia3} fps={30} width={1080} height={1920} durationInFrames={240} />
    <Composition id="Historia4" component={Historia4} fps={30} width={1080} height={1920} durationInFrames={300} />
    <Composition id="Historia5" component={Historia5} fps={30} width={1080} height={1920} durationInFrames={300} />
    <Composition id="KitDemo" component={Demo} fps={30} width={1080} height={1920} durationInFrames={150} />
  </>
);
