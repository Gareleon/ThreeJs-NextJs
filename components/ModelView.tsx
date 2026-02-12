import { PerspectiveCamera, View } from "@react-three/drei";
import { AmbientLight } from "three";
import Lights from "./Lights";
import { Suspense } from "react";
import { div } from "three/tsl";
import IPhone from "./iPhone";

const ModelView = ({
  index,
  groupRef,
  gsapType,
  controlRef,
  setRotationState,
  size,
  item,
}) => {
  return (
    <View
      index={index}
      id={gsapType}
      className={`border-2 border-blue-500 w-full h-full ${
        index === 2
      }?'right-[-100%]':''`}
    >
      // AmbientLight
      <ambientLight intensity={0.3}></ambientLight>
      <PerspectiveCamera makeDefault position={[0, 0, 4]} />
      <Lights />
      <Suspense fallback={null}>
        <IPhone />
      </Suspense>
    </View>
  );
};

export default ModelView;
