import type { Obj } from '../types';

// Tất cả hình đều có đáy nằm ở y = 0
export function Prim({ o }: { o: Obj }) {
  const c = o.color;
  const M = (col = c) => <meshStandardMaterial color={col} roughness={0.5} />;
  switch (o.type) {
    case 'sphere': return <mesh castShadow position={[0, 0.5, 0]}><sphereGeometry args={[0.5, 24, 24]} />{M()}</mesh>;
    case 'cone': return <mesh castShadow position={[0, 0.5, 0]}><coneGeometry args={[0.5, 1, 24]} />{M()}</mesh>;
    case 'tree': return (<group>
      <mesh castShadow position={[0, 0.5, 0]}><cylinderGeometry args={[0.12, 0.16, 1, 12]} />{M('#7c4a1e')}</mesh>
      <mesh castShadow position={[0, 1.6, 0]}><coneGeometry args={[0.7, 1.6, 16]} />{M()}</mesh></group>);
    case 'house': return (<group>
      <mesh castShadow position={[0, 0.6, 0]}><boxGeometry args={[2, 1.2, 1.6]} />{M()}</mesh>
      <mesh castShadow position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.6, 0.9, 4]} />{M('#9a3412')}</mesh>
      <mesh position={[0, 0.4, 0.81]}><boxGeometry args={[0.4, 0.8, 0.02]} />{M('#422006')}</mesh></group>);
    case 'car': return (<group>
      <mesh castShadow position={[0, 0.35, 0]}><boxGeometry args={[1.8, 0.5, 0.9]} />{M()}</mesh>
      <mesh castShadow position={[-0.1, 0.8, 0]}><boxGeometry args={[0.9, 0.4, 0.8]} />{M('#bfdbfe')}</mesh>
      {[[-0.6, 0.45], [0.6, 0.45], [-0.6, -0.45], [0.6, -0.45]].map(([x, z], i) =>
        <mesh key={i} position={[x, 0.18, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.18, 0.18, 0.15, 14]} />{M('#111')}</mesh>)}</group>);
    case 'character': return (<group>
      <mesh castShadow position={[0, 0.55, 0]}><capsuleGeometry args={[0.28, 0.6, 6, 12]} />{M()}</mesh>
      <mesh castShadow position={[0, 1.35, 0]}><sphereGeometry args={[0.25, 16, 16]} />{M('#fde68a')}</mesh></group>);
    default: return <mesh castShadow position={[0, 0.5, 0]}><boxGeometry args={[1, 1, 1]} />{M()}</mesh>;
  }
}
