"use client";

import { Canvas, useFrame, useThree} from "@react-three/fiber"
import { useEffect, useRef } from "react";
import type * as THREE from "three";
import { labState, setLabInvalidate } from "@/lib/motion/labState";




function Torus(){
    const mesh = useRef<THREE.Mesh>(null);
    const invalidate = useThree((s) => s.invalidate);

    useEffect(() => {
        setLabInvalidate(invalidate)
        return () => setLabInvalidate(null);
    }, [invalidate]);

    useFrame(({camera}) => {
        if (!mesh.current) return;
        mesh.current.rotation.x = labState.rotation;
        mesh.current.rotation.y = labState.rotation * 0.6;
        camera.position.z = labState.zoom;
    })

    return (
        <mesh ref={mesh}>
            <torusKnotGeometry args={[1, 0.3, 160, 24]}/>
            <meshStandardMaterial color="#DEDEDE" roughness={.4}/>
        </mesh>
    );
}

export default function SpinScene(){
    return (
        <Canvas frameloop="demand"
        camera={{position: [0,0, labState.zoom], fov: 40}}>
            <ambientLight intensity={.4}/>
            <directionalLight position={[3,4,5]} intensity={1.5}/>
            <Torus />
        </Canvas>
    );
}