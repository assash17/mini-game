import Matter from 'matter-js';

function circumRadius(body: Matter.Body): number {
  let maxR = 0;
  const { x: cx, y: cy } = body.position;
  for (const v of body.vertices) {
    maxR = Math.max(maxR, Math.hypot(v.x - cx, v.y - cy));
  }
  return maxR;
}

/** 근거리·고속에서 SAT 누락 후 겹침이 남는 경우 위치를 밀어 냄 */
export function resolveOverlappingBodies(bodies: Matter.Body[]) {
  const n = bodies.length;
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const a = bodies[i];
      const b = bodies[j];
      const dx = b.position.x - a.position.x;
      const dy = b.position.y - a.position.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-4) {
        continue;
      }
      const minDist = circumRadius(a) + circumRadius(b);
      const pen = minDist - dist;
      if (pen <= 0.25) {
        continue;
      }
      const nx = dx / dist;
      const ny = dy / dist;
      const half = pen * 0.52;
      Matter.Body.setPosition(a, {
        x: a.position.x - nx * half,
        y: a.position.y - ny * half,
      });
      Matter.Body.setPosition(b, {
        x: b.position.x + nx * half,
        y: b.position.y + ny * half,
      });

      const relAlong =
        (b.velocity.x - a.velocity.x) * nx + (b.velocity.y - a.velocity.y) * ny;
      if (relAlong < 0) {
        const push = -relAlong * 0.35;
        Matter.Body.setVelocity(a, {
          x: a.velocity.x - nx * push,
          y: a.velocity.y - ny * push,
        });
        Matter.Body.setVelocity(b, {
          x: b.velocity.x + nx * push,
          y: b.velocity.y + ny * push,
        });
      }
    }
  }
}